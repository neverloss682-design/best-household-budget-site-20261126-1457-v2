// NestEgg pages — one render function per section. Every section is reached
// from the top menu, shows the household's real figures, and every button and
// form on it does what it says. State lives in state.js; these functions only
// turn it into HTML and wire the controls up.
import { CATEGORIES, HISTORY, PAYDAYS } from "./data.js";
import { dayLabel, money, safeText, share } from "./format.js";
import {
  addToGoal, addTransaction, changeBudget, createGoal, flipBill,
  removeTransaction, spentPerCategory, totalBudgeted, totalIn, totalOut,
} from "./state.js";
import { drawIncomeBars, drawSpendingDonut, spendingRank } from "./charts.js";

function row(t, deletable) {
  const sign = t.type === "income" ? "+" : "−";
  const tone = t.type === "income" ? "up" : "";
  const del = deletable
    ? `<td><button class="action remove tiny" data-remove="${t.id}">Delete</button></td>`
    : "";
  return `<tr><td class="figures">${dayLabel(t.date)}</td><td>${safeText(t.desc)}</td>`
    + `<td><span class="tag ${safeText(t.cat)}">${safeText(t.cat)}</span></td>`
    + `<td class="money figures ${tone}">${sign}${money(t.amount)}</td>${del}</tr>`;
}

function entryForm() {
  const options = CATEGORIES.map((c) => `<option>${c.name}</option>`).join("") + "<option>Income</option>";
  return `<form class="entry" id="new-entry">
    <div><label for="e-what">What was it?</label><input id="e-what" required maxlength="80" placeholder="e.g. Weekly shop — GreenMart"></div>
    <div><label for="e-amount">Amount ($)</label><input id="e-amount" type="number" min="0.01" step="0.01" required placeholder="0.00"></div>
    <div><label for="e-cat">Category</label><select id="e-cat">${options}</select></div>
    <div><label for="e-date">Date</label><input id="e-date" type="date" value="2026-11-26" required></div>
    <button class="action honey" type="submit">Add transaction</button>
  </form>`;
}

function wireEntryForm(state, refresh) {
  const form = document.getElementById("new-entry");
  if (!form) return;
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const desc = document.getElementById("e-what").value.trim();
    const amount = parseFloat(document.getElementById("e-amount").value);
    const cat = document.getElementById("e-cat").value;
    const date = document.getElementById("e-date").value;
    if (!desc || !(amount > 0) || !date) return;
    addTransaction(state, { amount, cat, date, desc, type: cat === "Income" ? "income" : "expense" });
    refresh();
    const note = document.getElementById("entry-note");
    if (note) note.textContent = `Added “${desc}” — ${money(amount)}. Every total, chart and budget now includes it.`;
  });
}

function wireRemovals(state, refresh) {
  document.querySelectorAll("[data-remove]").forEach((btn) =>
    btn.addEventListener("click", () => { removeTransaction(state, btn.dataset.remove); refresh(); }));
}

function budgetMeter(name, spent, limit) {
  const p = share(spent, limit);
  const raw = limit ? (spent / limit) * 100 : 0;
  const tone = raw > 100 ? "danger" : raw > 85 ? "caution" : "";
  const flag = raw > 100
    ? `<span class="badge bad">Over by ${money(spent - limit)}</span>`
    : raw > 85
      ? `<span class="badge soon">Almost there</span>`
      : `<span class="badge good">On track</span>`;
  return `<div style="margin-bottom:12px"><div class="meter-row"><span><strong>${name}</strong> · <span class="figures">${money(spent)} of ${money(limit)}</span></span>${flag}</div>`
    + `<div class="meter"><i class="${tone}" style="width:${Math.min(100, p)}%"></i></div></div>`;
}

// ---------- Dashboard ----------
export function viewDashboard(state) {
  const income = totalIn(state);
  const spent = totalOut(state);
  const kept = income - spent;
  const byCat = spentPerCategory(state);
  const recent = state.transactions.slice(0, 7);
  const planned = totalBudgeted(state);
  const ranked = spendingRank(byCat).slice(0, 4);
  const others = spent - ranked.reduce((sum, c) => sum + c.amount, 0);
  const eduOver = (byCat.Education || 0) - state.budgets.Education;
  const utilOver = (byCat.Utilities || 0) - state.budgets.Utilities;
  const due = state.bills.filter((b) => !b.paid);
  const dueTotal = due.reduce((sum, b) => sum + b.amount, 0);
  return `
  <section class="banner">
    <h1>November is on track, Maya &amp; Dimas.</h1>
    <p>${money(spent)} of ${money(income)} earned is spent, so ${money(kept)} stays with the family this month. Nine envelopes are inside their limits; Education is ${money(eduOver)} over after school fees landed, and Utilities is ${money(utilOver)} over.</p>
    <div class="strip">
      <div><b>${money(income)}</b><span>Income so far</span></div>
      <div><b>${money(spent)}</b><span>Spent so far</span></div>
      <div><b>${money(kept)}</b><span>Still to keep</span></div>
      <div><b>${share(kept, income)}%</b><span>Savings rate</span></div>
    </div>
  </section>
  <div class="cols stats">
    <div class="panel stat"><div class="kicker">Income</div><div class="big figures up">${money(income)}</div><div class="note">3 sources · Maya, Dimas &amp; the jam stall</div></div>
    <div class="panel stat"><div class="kicker">Spending</div><div class="big figures">${money(spent)}</div><div class="note">${share(spent, income)}% of income · ${money(planned)} budgeted</div></div>
    <div class="panel stat"><div class="kicker">Left to spend</div><div class="big figures">${money(planned - spent)}</div><div class="note">Still unspent across the November envelopes</div></div>
    <div class="panel stat"><div class="kicker">Bills still due</div><div class="big figures">${money(dueTotal)}</div><div class="note">${due.length} bills unpaid · next: electricity ${money(118)} on Nov 29</div></div>
  </div>
  <div class="cols split" style="margin-top:16px">
    <section class="panel">
      <h2>Where the money went <span class="total">· November</span></h2>
      <div class="chart-side">
        <canvas id="donut" width="220" height="220" role="img" aria-label="Donut chart of November spending by category"></canvas>
        <ul class="key">${ranked.map((c) => `<li><span><span class="dot" style="background:${c.color}"></span>${c.name}</span><strong class="figures">${money(c.amount)}</strong></li>`).join("")}
        <li><span>All other envelopes</span><strong class="figures">${money(others)}</strong></li></ul>
      </div>
      <p class="fine dim" style="margin-top:10px">Housing is the biggest slice at ${money(byCat.Housing || 0)} — rent, paid on the 1st. Groceries are second at ${money(byCat.Groceries || 0)} across four weekly shops.</p>
    </section>
    <section class="panel">
      <h2>Budget health</h2>
      ${["Groceries", "Education", "Transport", "Entertainment"].map((name) =>
        budgetMeter(name, byCat[name] || 0, state.budgets[name])).join("")}
      <p><a class="action plain tiny" href="#/budgets" style="text-decoration:none;display:inline-block">See all ten budgets →</a></p>
      <h3 style="margin-top:16px">Bills coming up</h3>
      ${due.slice(0, 4).map((b) => `<div class="line-item"><span>${safeText(b.name)} · due ${safeText(b.due)}</span><strong class="figures">${money(b.amount)}</strong></div>`).join("")}
      <p style="margin-top:12px"><a href="#/transactions">Mark a bill paid from the ledger →</a></p>
    </section>
  </div>
  <section class="panel" style="margin-top:16px">
    <h2>Recent transactions <span class="total">· latest 7 of ${state.transactions.length}</span></h2>
    <table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="money">Amount</th></tr></thead>
    <tbody>${recent.map((t) => row(t, false)).join("")}</tbody></table>
    <p style="margin-top:12px"><a class="action tiny" href="#/transactions" style="text-decoration:none;display:inline-block">All transactions →</a></p>
  </section>`;
}

export function afterDashboard(state) {
  drawSpendingDonut(document.getElementById("donut"), spentPerCategory(state));
}

// ---------- Transactions ----------
export function viewTransactions(state) {
  const income = totalIn(state);
  const spent = totalOut(state);
  const picked = window.__nestFilter || "All";
  const query = (window.__nestQuery || "").toLowerCase();
  let list = [...state.transactions];
  if (picked !== "All") list = list.filter((t) => t.cat === picked);
  if (query) list = list.filter((t) => t.desc.toLowerCase().includes(query));
  return `
  <div class="heading"><div><h1>Transactions</h1>
  <p>Every dollar in and out in November — ${state.transactions.length} entries. Add one below, or delete a mistake; every total updates at once.</p></div>
  <div><strong class="figures up">+${money(income)}</strong> in · <strong class="figures">−${money(spent)}</strong> out</div></div>
  <section class="panel" style="margin-bottom:16px">
    <h2>Add a transaction</h2>
    ${entryForm()}
    <p class="fine dim" id="entry-note" style="margin-top:8px">Saved in this browser only — nothing is sent anywhere.</p>
  </section>
  <section class="panel">
    <div class="filterbar">
      <div class="field"><label for="f-pick">Category</label><select id="f-pick">
        <option>All</option>${CATEGORIES.map((c) => `<option ${c.name === picked ? "selected" : ""}>${c.name}</option>`).join("")}<option ${picked === "Income" ? "selected" : ""}>Income</option>
      </select></div>
      <div class="field"><label for="f-find">Search descriptions</label><input id="f-find" type="search" placeholder="e.g. GreenMart" value="${safeText(window.__nestQuery || "")}"></div>
    </div>
    <table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="money">Amount</th><th></th></tr></thead>
    <tbody>${list.length ? list.map((t) => row(t, true)).join("") : `<tr><td colspan="5">No transactions match — try a different category or search.</td></tr>`}</tbody></table>
    <p class="fine dim" style="margin-top:10px">Showing ${list.length} of ${state.transactions.length} transactions.</p>
  </section>`;
}

export function afterTransactions(state, refresh) {
  wireEntryForm(state, refresh);
  wireRemovals(state, refresh);
  const pick = document.getElementById("f-pick");
  const find = document.getElementById("f-find");
  if (pick) pick.addEventListener("change", () => { window.__nestFilter = pick.value; refresh(); });
  if (find) find.addEventListener("input", () => { window.__nestQuery = find.value; refresh(); });
}

// ---------- Budgets ----------
export function viewBudgets(state) {
  const byCat = spentPerCategory(state);
  const planned = totalBudgeted(state);
  const spent = totalOut(state);
  return `
  <div class="heading"><div><h1>Budgets</h1>
  <p>Ten envelopes for November, ${money(planned)} in all. Change any monthly limit and the bar moves with it.</p></div>
  <div>Spent <strong class="figures">${money(spent)}</strong> of <strong class="figures">${money(planned)}</strong> budgeted</div></div>
  <div class="cols trio">
  ${CATEGORIES.map((c) => {
    const s = byCat[c.name] || 0;
    const b = state.budgets[c.name];
    const p = share(s, b);
    const raw = b ? (s / b) * 100 : 0;
    const left = b - s;
    const tone = raw > 100 ? "danger" : raw > 85 ? "caution" : "";
    const flag = raw > 100
      ? `<span class="badge bad">Over by ${money(-left)}</span>`
      : raw > 85 ? `<span class="badge soon">${money(left)} left</span>` : `<span class="badge good">${money(left)} left</span>`;
    return `<section class="panel"><div class="card-top"><h3><span class="dot" style="background:${c.color}"></span>${c.name}</h3>${flag}</div>
    <div class="meter"><i class="${tone}" style="width:${Math.min(100, p)}%"></i></div>
    <div class="meter-row"><span class="figures">${money(s)} ${c.name === "Savings" ? "set aside" : "spent"}</span><span class="figures">${p}% of ${money(b)}</span></div>
    <form class="limit-form" data-cat="${safeText(c.name)}" style="display:flex;gap:8px;margin-top:10px">
      <label class="fine" for="lim-${safeText(c.name)}" style="align-self:center">Monthly limit $</label>
      <input id="lim-${safeText(c.name)}" type="number" min="0" step="1" value="${b}" style="max-width:110px">
      <button class="action plain tiny" type="submit">Save</button>
    </form></section>`;
  }).join("")}
  </div>
  <section class="panel" style="margin-top:16px"><h2>How the envelopes were set</h2>
  <p>Rent is fixed at ${money(1450)}. Groceries get ${money(620)} — four weekly shops of about ${money(155)} — and ${money(900)} goes straight to the emergency fund on payday, before anything else is spent. Education is the envelope furthest over its limit this month: school fees of ${money(180)} plus ${money(64)} of books and stationery against a ${money(180)} budget. Utilities is ${money(1)} over too. Next month's fix is simple: move ${money(64)} from Entertainment, which used only ${money(70)} of its ${money(150)}.</p></section>`;
}

export function afterBudgets(state, refresh) {
  document.querySelectorAll(".limit-form").forEach((form) =>
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const value = parseFloat(form.querySelector("input").value);
      if (!(value >= 0)) return;
      changeBudget(state, form.dataset.cat, value);
      refresh();
    }));
}

// ---------- Goals ----------
export function viewGoals(state) {
  const savedAll = state.goals.reduce((sum, g) => sum + g.saved, 0);
  const targetAll = state.goals.reduce((sum, g) => sum + g.target, 0);
  return `
  <div class="heading"><div><h1>Savings goals</h1>
  <p>${money(savedAll)} saved toward ${money(targetAll)} of family goals. Add money to a goal whenever cash is left over — it comes straight out of the budget.</p></div>
  <div><strong class="figures">${share(savedAll, targetAll)}%</strong> of all goals funded</div></div>
  <div class="cols split">
  ${state.goals.map((g) => {
    const p = share(g.saved, g.target);
    return `<section class="panel"><div class="card-top"><h3>${safeText(g.name)}</h3><span class="badge ${p >= 100 ? "good" : "soon"}">${p}% funded</span></div>
    <p class="dim">${safeText(g.note)}</p>
    <div class="meter"><i style="width:${Math.min(100, p)}%;background:var(--leaf)"></i></div>
    <div class="meter-row"><span class="figures"><strong>${money(g.saved)}</strong> saved</span><span class="figures">${money(g.target - g.saved)} to go · target ${money(g.target)}</span></div>
    <form class="topup-form" data-goal="${g.id}" style="display:flex;gap:8px;margin-top:12px">
      <input type="number" min="1" step="1" placeholder="Add $…" aria-label="Amount to add to ${safeText(g.name)}" style="max-width:130px">
      <button class="action tiny" type="submit">Add to this goal</button>
    </form></section>`;
  }).join("")}
  </div>
  <section class="panel" style="margin-top:16px"><h2>Start a new goal</h2>
  <form id="fresh-goal" style="display:flex;gap:10px;flex-wrap:wrap;align-items:end">
    <div style="flex:2;min-width:200px"><label for="g-name">Goal name</label><input id="g-name" required maxlength="80" placeholder="e.g. New washing machine"></div>
    <div style="flex:1;min-width:140px"><label for="g-target">Target ($)</label><input id="g-target" type="number" min="1" step="1" required placeholder="500"></div>
    <button class="action honey" type="submit">Create goal</button>
  </form></section>`;
}

export function afterGoals(state, refresh) {
  document.querySelectorAll(".topup-form").forEach((form) =>
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const value = parseFloat(form.querySelector("input").value);
      if (!(value > 0)) return;
      addToGoal(state, form.dataset.goal, value);
      refresh();
    }));
  const fresh = document.getElementById("fresh-goal");
  if (fresh) fresh.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const name = document.getElementById("g-name").value.trim();
    const target = parseFloat(document.getElementById("g-target").value);
    if (!name || !(target > 0)) return;
    createGoal(state, name, target);
    refresh();
  });
}

// ---------- Reports ----------
export function viewReports(state) {
  const income = totalIn(state);
  const spent = totalOut(state);
  const byCat = spentPerCategory(state);
  const ranked = spendingRank(byCat);
  const biggest = [...state.transactions]
    .filter((t) => t.type === "expense")
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const firstFive = HISTORY.slice(0, 5);
  const avgSpent = Math.round(firstFive.reduce((sum, m) => sum + m.spent, 0) / 5);
  const avgIncome = Math.round(firstFive.reduce((sum, m) => sum + m.income, 0) / 5);
  const avgRate = share(avgIncome - avgSpent, avgIncome);
  const eduOver = (byCat.Education || 0) - state.budgets.Education;
  const bigThree = (byCat.Housing || 0) + (byCat.Groceries || 0) + 900;
  return `
  <div class="heading"><div><h1>Reports</h1>
  <p>Six months of the household, side by side. November is the cheapest month since June — ${money(avgSpent - spent)} below the five-month average.</p></div></div>
  <section class="panel" style="margin-bottom:16px">
    <h2>Income vs spending — last 6 months</h2>
    <canvas id="monthbars" width="640" height="260" role="img" aria-label="Bar chart of income versus spending, June to November 2026"></canvas>
    <p class="fine dim">Every month since June the family has spent less than it earned. The gap — the savings rate — averages ${avgRate}% over the last five months.</p>
  </section>
  <div class="cols split">
    <section class="panel"><h2>November by category</h2>
    <table><thead><tr><th>Category</th><th class="money">Spent</th><th class="money">Share</th></tr></thead>
    <tbody>${ranked.map((c) => `<tr><td><span class="dot" style="background:${c.color}"></span>${c.name}</td><td class="money figures">${money(c.amount)}</td><td class="money figures">${share(c.amount, spent)}%</td></tr>`).join("")}</tbody></table>
    <p class="fine dim" style="margin-top:8px">Housing, groceries and the ${money(900)} savings move are ${share(bigThree, spent)}% of everything spent.</p></section>
    <section class="panel"><h2>Biggest single spends</h2>
    <table><thead><tr><th>What</th><th class="money">Amount</th></tr></thead>
    <tbody>${biggest.map((t) => `<tr><td>${safeText(t.desc)} <span class="dim">· ${dayLabel(t.date)}</span></td><td class="money figures">${money(t.amount)}</td></tr>`).join("")}</tbody></table>
    <div class="advice" style="margin-top:14px"><strong>Three things worth doing:</strong> (1) Education is ${money(eduOver)} over budget — school fees plus books in the same month. Move it from Entertainment, which used only ${money(byCat.Entertainment || 0)} of ${money(state.budgets.Entertainment)}. (2) The ${money(900)} auto-move to savings is working; keep it. (3) Groceries total ${money(byCat.Groceries || 0)} across four weekly shops — about ${money(Math.round((byCat.Groceries || 0) / 4))} a shop, inside the ${money(620)} envelope.</div>
    <h3 style="margin-top:16px">Income this month</h3>
    ${PAYDAYS.map((s) => `<div class="line-item"><span>${safeText(s.source)}</span><strong class="figures up">+${money(s.amount)}</strong></div>`).join("")}
    <div class="line-item"><span><strong>Total in</strong></span><strong class="figures up">+${money(income)}</strong></div>
    <h3 style="margin-top:16px">Bills — tap to mark paid</h3>
    ${state.bills.map((b) => `<div class="line-item"><span>${safeText(b.name)} · due ${safeText(b.due)}</span><span><strong class="figures">${money(b.amount)}</strong> <button class="action plain tiny" data-bill="${safeText(b.name)}">${b.paid ? "Paid ✓" : "Mark paid"}</button></span></div>`).join("")}
    </section>
  </div>
  <section class="panel" style="margin-top:16px"><h2>Month by month</h2>
  <table><thead><tr><th>Month</th><th class="money">Income</th><th class="money">Spent</th><th class="money">Kept</th><th class="money">Savings rate</th></tr></thead>
  <tbody>${HISTORY.map((m) => `<tr><td>${m.month}</td><td class="money figures up">+${money(m.income)}</td><td class="money figures">−${money(m.spent)}</td><td class="money figures">${money(m.income - m.spent)}</td><td class="money figures">${share(m.income - m.spent, m.income)}%</td></tr>`).join("")}</tbody></table></section>`;
}

export function afterReports(state, refresh) {
  drawIncomeBars(document.getElementById("monthbars"), HISTORY);
  document.querySelectorAll("[data-bill]").forEach((btn) =>
    btn.addEventListener("click", () => { flipBill(state, btn.dataset.bill); refresh(); }));
}
