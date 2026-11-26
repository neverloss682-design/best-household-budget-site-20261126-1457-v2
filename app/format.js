// NestEgg formatting — money, dates and safe text, in one small module so
// every page prints a figure the same way.
export function money(n) {
  const sign = n < 0 ? "−$" : "$";
  return sign + Math.abs(n).toLocaleString("en-US", {
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
  });
}

export function moneyExact(n) {
  const sign = n < 0 ? "−$" : "$";
  return sign + Math.abs(n).toLocaleString("en-US", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
}

export function share(part, whole) {
  if (!whole) return 0;
  return Math.round((part / whole) * 100);
}

export function dayLabel(iso) {
  return new Date(iso + "T12:00:00").toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
  });
}

export function safeText(value) {
  const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return String(value).replace(/[&<>"']/g, (ch) => map[ch]);
}
