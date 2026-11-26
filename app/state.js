// NestEgg state — everything the household has entered, in one object.
// First visit seeds it from data.js; after that every change is written to
// localStorage, so the budget survives a reload and a closed tab. Totals are
// always computed from the ledger, never stored alongside it.
import { BILLS, CATEGORIES, GOALS, SEED_TRANSACTIONS } from "./data.js";

const STORAGE_KEY = "nestegg-v2";

function freshState() {
  const budgets = {};
  for (const c of CATEGORIES) budgets[c.name] = c.budget;
  return {
    bills: BILLS.map((b) => ({ ...b })),
    budgets,
    goals: GOALS.map((g) => ({ ...g })),
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
  };
}

export function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      const ok = parsed && Array.isArray(parsed.transactions)
        && parsed.budgets && Array.isArray(parsed.goals) && Array.isArray(parsed.bills);
      if (ok) return parsed;
    }
  } catch (err) { /* unreadable storage: start from the seed below */ }
  const state = freshState();
  persist(state);
  return state;
}

export function persist(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) { /* storage full or blocked: the page still works in memory */ }
}

export function resetState() {
  const state = freshState();
  persist(state);
  return state;
}

export function totalIn(state) {
  let sum = 0;
  for (const t of state.transactions) if (t.type === "income") sum += t.amount;
  return sum;
}

export function totalOut(state) {
  let sum = 0;
  for (const t of state.transactions) if (t.type === "expense") sum += t.amount;
  return sum;
}

export function spentPerCategory(state) {
  const per = {};
  for (const t of state.transactions) {
    if (t.type !== "expense") continue;
    per[t.cat] = (per[t.cat] || 0) + t.amount;
  }
  return per;
}

export function totalBudgeted(state) {
  return Object.values(state.budgets).reduce((sum, b) => sum + b, 0);
}

function newestFirst(a, b) {
  if (a.date !== b.date) return a.date < b.date ? 1 : -1;
  return 0;
}

export function addTransaction(state, entry) {
  const id = "t" + Date.now().toString(36);
  state.transactions.push({ id, ...entry });
  state.transactions.sort(newestFirst);
  persist(state);
  return id;
}

export function removeTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  persist(state);
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.min(goal.target, Math.max(0, goal.saved + amount));
  persist(state);
}

export function createGoal(state, name, target) {
  const id = "g" + Date.now().toString(36);
  state.goals.push({ id, name, note: "Added by the family.", saved: 0, target });
  persist(state);
  return id;
}

export function changeBudget(state, category, amount) {
  state.budgets[category] = Math.max(0, amount);
  persist(state);
}

export function flipBill(state, name) {
  const bill = state.bills.find((b) => b.name === name);
  if (bill) {
    bill.paid = !bill.paid;
    persist(state);
  }
}
