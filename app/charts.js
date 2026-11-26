// Hand-drawn inline SVG charts — no library, so the first load stays small. Each builder takes
// plain data and returns an SVG string sized by viewBox, so it scales from phone to desktop.

import { categoryColor } from './data.js';
import { fmtRpShort } from './store.js';

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
}

// Donut of spending by category, with a legend listing each slice's share.
export function categoryDonut(rows) {
  const total = rows.reduce((sum, r) => sum + r.amount, 0);
  if (!total) return '<p class="empty">No spending recorded this month.</p>';
  const cx = 90;
  const cy = 90;
  const rOuter = 78;
  const rInner = 48;
  let angle = -Math.PI / 2;
  const slices = rows
    .map((row) => {
      const frac = row.amount / total;
      const start = angle;
      const end = angle + frac * Math.PI * 2;
      angle = end;
      const large = frac > 0.5 ? 1 : 0;
      const p = (a, r) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
      const d = `M ${p(start, rOuter)} A ${rOuter} ${rOuter} 0 ${large} 1 ${p(end, rOuter)} L ${p(end, rInner)} A ${rInner} ${rInner} 0 ${large} 0 ${p(start, rInner)} Z`;
      return `<path d="${d}" fill="${categoryColor(row.category)}"><title>${esc(row.category)}: ${esc(fmtRpShort(row.amount))}</title></path>`;
    })
    .join('');
  const legend = rows
    .map(
      (row) => `<li><span class="swatch" style="background:${categoryColor(row.category)}"></span>${esc(row.category)}<span class="legend-val">${esc(fmtRpShort(row.amount))} · ${((row.amount / total) * 100).toFixed(0)}%</span></li>`,
    )
    .join('');
  return `<div class="donut-wrap">
    <svg viewBox="0 0 180 180" class="donut" role="img" aria-label="Spending by category">${slices}
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-total">${esc(fmtRpShort(total))}</text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" class="donut-sub">spent in Nov</text>
    </svg>
    <ul class="legend">${legend}</ul>
  </div>`;
}

// Grouped bars: income vs expenses per month, with value labels on the current month.
export function trendBars(rows) {
  const w = 560;
  const h = 240;
  const padL = 8;
  const padB = 26;
  const padT = 18;
  const max = Math.max(...rows.flatMap((r) => [r.income, r.expenses])) * 1.12;
  const groupW = (w - padL * 2) / rows.length;
  const barW = Math.min(26, groupW / 2 - 4);
  const y = (v) => padT + (h - padB - padT) * (1 - v / max);
  const grid = [0.25, 0.5, 0.75]
    .map((f) => {
      const gy = y(max * f);
      return `<line x1="${padL}" y1="${gy.toFixed(1)}" x2="${w - padL}" y2="${gy.toFixed(1)}" class="gridline"/><text x="${w - padL}" y="${(gy - 3).toFixed(1)}" text-anchor="end" class="axis-label">${esc(fmtRpShort(max * f))}</text>`;
    })
    .join('');
  const bars = rows
    .map((row, i) => {
      const gx = padL + i * groupW + groupW / 2;
      const last = i === rows.length - 1;
      const label = (v, x) =>
        last ? `<text x="${x.toFixed(1)}" y="${(y(v) - 4).toFixed(1)}" text-anchor="middle" class="bar-label">${esc(fmtRpShort(v))}</text>` : '';
      return `<rect x="${(gx - barW - 2).toFixed(1)}" y="${y(row.income).toFixed(1)}" width="${barW}" height="${(y(0) - y(row.income)).toFixed(1)}" rx="3" class="bar-income"><title>${esc(row.label)} income ${esc(fmtRpShort(row.income))}</title></rect>
      <rect x="${(gx + 2).toFixed(1)}" y="${y(row.expenses).toFixed(1)}" width="${barW}" height="${(y(0) - y(row.expenses)).toFixed(1)}" rx="3" class="bar-expense"><title>${esc(row.label)} expenses ${esc(fmtRpShort(row.expenses))}</title></rect>
      ${label(row.income, gx - barW / 2 - 2)}${label(row.expenses, gx + barW / 2 + 2)}
      <text x="${gx.toFixed(1)}" y="${h - 8}" text-anchor="middle" class="axis-label${last ? ' axis-current' : ''}">${esc(row.label)}</text>`;
    })
    .join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="trend" role="img" aria-label="Income versus expenses, last six months">${grid}${bars}</svg>
  <p class="chart-key"><span class="swatch sw-income"></span>Income <span class="swatch sw-expense"></span>Expenses</p>`;
}
