// NestEgg charts — plain canvas, no library, drawn from the household's own
// numbers. Two pictures: a donut of November spending by envelope, and bars
// of income against spending for the last six months.
import { CATEGORIES } from "./data.js";
import { money } from "./format.js";

function prepare(canvas, width, height) {
  const scale = window.devicePixelRatio || 1;
  canvas.width = width * scale;
  canvas.height = height * scale;
  canvas.style.width = width + "px";
  canvas.style.height = height + "px";
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  return ctx;
}

function rankedSpending(byCat) {
  return CATEGORIES
    .map((c) => ({ amount: byCat[c.name] || 0, color: c.color, name: c.name }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export function drawSpendingDonut(canvas, byCat) {
  const size = 220;
  const ctx = prepare(canvas, size, size);
  const slices = rankedSpending(byCat);
  const total = slices.reduce((sum, s) => sum + s.amount, 0);
  const cx = size / 2;
  const cy = size / 2;
  if (!total) {
    ctx.fillStyle = "#5f6f6d";
    ctx.font = "14px sans-serif";
    ctx.fillText("No spending yet", 62, 112);
    return;
  }
  let start = -Math.PI / 2;
  for (const slice of slices) {
    const sweep = (slice.amount / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 88, start, start + sweep);
    ctx.closePath();
    ctx.fillStyle = slice.color;
    ctx.fill();
    start += sweep;
  }
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(cx, cy, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";
  ctx.fillStyle = "#1d2a29";
  ctx.font = "800 22px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(money(total), cx, cy - 2);
  ctx.fillStyle = "#5f6f6d";
  ctx.font = "12px sans-serif";
  ctx.fillText("spent in November", cx, cy + 18);
  ctx.textAlign = "left";
}

export function drawIncomeBars(canvas, months) {
  const width = 640;
  const height = 260;
  const left = 52;
  const top = 14;
  const bottom = 30;
  const ctx = prepare(canvas, width, height);
  const peak = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.08;
  const plotW = width - left - 12;
  const plotH = height - top - bottom;
  const slot = plotW / months.length;
  const barW = Math.min(30, (slot - 18) / 2);

  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#5f6f6d";
  ctx.textAlign = "right";
  for (let step = 0; step <= 4; step += 1) {
    const value = (peak / 1.08 / 4) * step;
    const y = top + plotH - (value / peak) * plotH;
    ctx.fillText("$" + Math.round(value).toLocaleString(), left - 8, y + 4);
    ctx.strokeStyle = "#eee7d8";
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(width - 12, y);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  months.forEach((m, i) => {
    const x = left + i * slot + slot / 2;
    const incomeH = (m.income / peak) * plotH;
    const spentH = (m.spent / peak) * plotH;
    ctx.fillStyle = "#0f5257";
    ctx.fillRect(x - barW - 3, top + plotH - incomeH, barW, incomeH);
    ctx.fillStyle = "#e8a33d";
    ctx.fillRect(x + 3, top + plotH - spentH, barW, spentH);
    ctx.fillStyle = "#1d2a29";
    ctx.fillText(m.month.replace(" 2026", ""), x, height - 10);
  });

  ctx.textAlign = "left";
  ctx.fillStyle = "#0f5257";
  ctx.fillRect(left, 2, 10, 10);
  ctx.fillStyle = "#1d2a29";
  ctx.fillText("Income", left + 15, 11);
  ctx.fillStyle = "#e8a33d";
  ctx.fillRect(left + 75, 2, 10, 10);
  ctx.fillStyle = "#1d2a29";
  ctx.fillText("Spending", left + 90, 11);
}

export function spendingRank(byCat) {
  return rankedSpending(byCat);
}
