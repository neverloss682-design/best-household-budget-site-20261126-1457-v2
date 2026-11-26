// NestEgg router — hash routes for the five sections, one shared state, and a
// fresh render on every change so totals, charts and budgets always agree.
import { loadState } from "./state.js";
import {
  afterBudgets, afterDashboard, afterGoals, afterReports, afterTransactions,
  viewBudgets, viewDashboard, viewGoals, viewReports, viewTransactions,
} from "./views.js";

const SECTIONS = {
  dashboard: { after: afterDashboard, render: viewDashboard },
  transactions: { after: afterTransactions, render: viewTransactions },
  budgets: { after: afterBudgets, render: viewBudgets },
  goals: { after: afterGoals, render: viewGoals },
  reports: { after: afterReports, render: viewReports },
};

let state = loadState();

function show() {
  const name = (location.hash || "#/").replace(/^#\//, "").split("/")[0] || "dashboard";
  const section = SECTIONS[name] || SECTIONS.dashboard;
  const screen = document.getElementById("screen");
  screen.innerHTML = section.render(state);
  if (section.after) section.after(state, show);
  document.querySelectorAll("[data-page]").forEach((link) =>
    link.classList.toggle("on", link.dataset.page === name));
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", show);
show();
