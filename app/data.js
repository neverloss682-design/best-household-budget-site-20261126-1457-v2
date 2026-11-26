// NestEgg seed data — the Wijaya household's November 2026, as it really was.
// Two salaries, one market stall, ten envelopes, four goals, six months back.
// Transactions are kept as compact rows [date, description, category, $, kind]
// and turned into objects below, so the ledger stays easy to read and edit.

export const HOUSEHOLD = {
  name: "Wijaya Household",
  people: "Maya & Dimas",
  month: "November 2026",
  currency: "USD",
  home: "12 Oak Lane",
};

export const CATEGORIES = [
  { budget: 1450, color: "#2f6f8f", name: "Housing" },
  { budget: 620, color: "#6a8f3c", name: "Groceries" },
  { budget: 340, color: "#b97a1a", name: "Transport" },
  { budget: 260, color: "#6a5acd", name: "Utilities" },
  { budget: 280, color: "#b3402e", name: "Dining" },
  { budget: 150, color: "#c25a8a", name: "Entertainment" },
  { budget: 220, color: "#2e7d6b", name: "Health" },
  { budget: 180, color: "#2f8fa8", name: "Education" },
  { budget: 240, color: "#7a4a9e", name: "Shopping" },
  { budget: 900, color: "#2e7d4f", name: "Savings" },
];

export const PAYDAYS = [
  { amount: 2950, source: "Maya — school teacher salary" },
  { amount: 2400, source: "Dimas — delivery driver salary" },
  { amount: 210, source: "Weekend market stall (Maya's jams)" },
];

export const HISTORY = [
  { income: 5480, month: "Jun 2026", spent: 4410 },
  { income: 5520, month: "Jul 2026", spent: 4625 },
  { income: 5490, month: "Aug 2026", spent: 4290 },
  { income: 5560, month: "Sep 2026", spent: 4475 },
  { income: 5530, month: "Oct 2026", spent: 4180 },
  { income: 5560, month: "Nov 2026", spent: 4073 },
];

export const GOALS = [
  { id: "g1", name: "Emergency fund — 3 months of rent", note: "Rent is $1,450 a month; three months is the safety net.", saved: 2980, target: 4350 },
  { id: "g2", name: "Family trip to Yogyakarta", note: "Train tickets, three nights, and food for four days in July.", saved: 1240, target: 1800 },
  { id: "g3", name: "New fridge (the old one hums all night)", note: "Energy-efficient model, on sale in January if we are ready.", saved: 410, target: 950 },
  { id: "g4", name: "Dimas's motorbike service fund", note: "Tyres and brakes before the rainy season peaks.", saved: 265, target: 300 },
];

export const BILLS = [
  { amount: 1450, due: "Nov 28", name: "Rent — 12 Oak Lane", paid: true },
  { amount: 118, due: "Nov 29", name: "Electricity (PLN)", paid: false },
  { amount: 46, due: "Nov 29", name: "Water", paid: false },
  { amount: 55, due: "Dec 1", name: "Internet — home fibre 100 Mbps", paid: false },
  { amount: 64, due: "Dec 2", name: "Phone — Maya + Dimas", paid: false },
  { amount: 180, due: "Dec 5", name: "Kids' school fees", paid: false },
];

// Every November transaction so far, newest first in the file is not needed:
// the store sorts them by date when it loads.
const LEDGER_ROWS = [
  ["2026-11-01", "Maya — school teacher salary", "Income", 2950, "income"],
  ["2026-11-01", "Rent — 12 Oak Lane", "Housing", 1450, "expense"],
  ["2026-11-02", "Weekly shop — GreenMart", "Groceries", 148, "expense"],
  ["2026-11-03", "Petrol — Shell station", "Transport", 42, "expense"],
  ["2026-11-04", "Dinner out — Warung Sari", "Dining", 38, "expense"],
  ["2026-11-05", "Dimas — delivery driver salary", "Income", 2400, "income"],
  ["2026-11-06", "Electricity top-up", "Utilities", 96, "expense"],
  ["2026-11-07", "Kids' shoes — SportsDirect", "Shopping", 74, "expense"],
  ["2026-11-08", "Weekly shop — GreenMart", "Groceries", 162, "expense"],
  ["2026-11-09", "Cinema — family film night", "Entertainment", 46, "expense"],
  ["2026-11-10", "Dentist check-up — Maya", "Health", 85, "expense"],
  ["2026-11-11", "Bus passes — both kids", "Transport", 58, "expense"],
  ["2026-11-12", "School books + stationery", "Education", 64, "expense"],
  ["2026-11-13", "Weekend market stall — jam sales", "Income", 210, "income"],
  ["2026-11-14", "Weekly shop — GreenMart", "Groceries", 139, "expense"],
  ["2026-11-15", "Lunch with grandparents", "Dining", 52, "expense"],
  ["2026-11-16", "Internet — home fibre", "Utilities", 55, "expense"],
  ["2026-11-17", "Petrol — Shell station", "Transport", 45, "expense"],
  ["2026-11-18", "Pharmacy — flu medicine", "Health", 32, "expense"],
  ["2026-11-19", "Streaming — films + music", "Entertainment", 24, "expense"],
  ["2026-11-20", "Weekly shop — GreenMart", "Groceries", 121, "expense"],
  ["2026-11-21", "Takeaway pizza Friday", "Dining", 34, "expense"],
  ["2026-11-22", "School fees — November", "Education", 180, "expense"],
  ["2026-11-23", "Winter jackets — two kids", "Shopping", 118, "expense"],
  ["2026-11-24", "Water bill", "Utilities", 46, "expense"],
  ["2026-11-25", "Move to emergency fund", "Savings", 900, "expense"],
  ["2026-11-25", "Phone top-up — Maya + Dimas", "Utilities", 64, "expense"],
];

export const SEED_TRANSACTIONS = LEDGER_ROWS.map(([date, desc, cat, amount, type], i) => ({
  amount,
  cat,
  date,
  desc,
  id: "t" + String(i + 1).padStart(2, "0"),
  type,
}));
