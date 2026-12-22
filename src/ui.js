// ── Small helpers ──
const esc = s => String(s === null || s === undefined ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const chip = (t, k = "muted") => `<span class="chip chip-${k}">${t}</span>`;
const eligChip = (l, v) => v === true ? chip("✓ " + l, "ok") : (v === false ? chip("✗ " + l, "bad") : chip("… " + l, "muted"));
const opt = (v, label, sel) => `<option value="${esc(v)}"${sel ? " selected" : ""}>${esc(label)}</option>`;
const fmtN = (v, d = 1) => (v === null || v === undefined) ? "" : String(Math.round(v * 10 ** d) / 10 ** d);
let toastT;
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 2200);
}

// ── Line icons (one consistent set) ──
const IP = {
  home: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  task: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
  note: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  flag: '<path d="M4 22V4M4 4s2-1 5-1 5 2 8 2 3-1 3-1v11s-1 1-3 1-5-2-8-2-5 1-5 1"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><rect x="8" y="6" width="8" height="4" rx="1"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
  rules: '<path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>',
  cap: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/><path d="M22 10v6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
  chevDown: '<path d="M6 9l6 6 6-6"/>',
  left: '<path d="M15 18l-6-6 6-6"/>', right: '<path d="M9 18l6-6-6-6"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  down: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5M12 15V3"/>',
  up: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M17 8l-5-5-5 5M12 3v12"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  sigma: '<path d="M18 4H6l6 8-6 8h12"/>',
  chart: '<path d="M18 20V10M12 20V4M6 20v-6"/>',
  code: '<path d="M16 18l6-6-6-6M8 6l-6 6 6 6"/>',
  type: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
  play: '<path d="M6 4l14 8-14 8z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
};
const ic = (k, extra = "") => `<svg class="i" viewBox="0 0 24 24" ${extra}>${IP[k] || ""}</svg>`;
const SUBJ_IC = { t2_m2: "sigma", t2_s2: "chart", t2_py: "code", t2_e2: "type" };
const subjIc = id => ic(SUBJ_IC[id] || "book");

// ── Drawings (same originals as the Streamlit app) ──
const ILLUS = {
  t2_m2: c => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${c}" opacity="0.15"/><path d="M16 46 L16 18 L44 46 Z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M16 40 h6 M16 34 h4 M16 28 h6" stroke="${c}" stroke-width="2"/><circle cx="44" cy="20" r="6" fill="none" stroke="${c}" stroke-width="3"/></svg>`,
  t2_s2: c => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${c}" opacity="0.15"/><rect x="16" y="34" width="7" height="12" rx="2" fill="${c}" opacity="0.6"/><rect x="28" y="24" width="7" height="22" rx="2" fill="${c}"/><rect x="40" y="30" width="7" height="16" rx="2" fill="${c}" opacity="0.8"/><path d="M14 26 Q 32 6 50 22" fill="none" stroke="${c}" stroke-width="2.5" stroke-dasharray="3 3"/></svg>`,
  t2_py: c => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${c}" opacity="0.15"/><rect x="14" y="18" width="36" height="24" rx="4" fill="#fff" stroke="${c}" stroke-width="3"/><path d="M10 46 h44" stroke="${c}" stroke-width="4" stroke-linecap="round"/><path d="M24 26 l-5 4 l5 4 M40 26 l5 4 l-5 4 M34 24 l-4 12" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/></svg>`,
  t2_e2: c => `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="${c}" opacity="0.15"/><path d="M12 22 q10 -4 20 2 v22 q-10 -6 -20 -2z M52 22 q-10 -4 -20 2 v22 q10 -6 20 -2z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M46 10 q-8 6 -10 18" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/></svg>`,
};
const illus = id => (ILLUS[id] || ILLUS.t2_m2)(col(id));
const FREE_SVG = c => `<svg viewBox="0 0 160 90" width="150" style="display:block;margin:4px auto 2px">
<ellipse cx="80" cy="82" rx="64" ry="5" fill="${c}" opacity="0.10"/>
<path d="M22 74 q18 -8 36 0 v-30 q-18 -8 -36 0z" fill="#fbf8ec" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M58 74 q18 -8 36 0 v-30 q-18 -8 -36 0z" fill="#fbf8ec" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>
<path d="M28 52 q12 -4 24 0 M28 59 q12 -4 24 0 M64 52 q12 -4 24 0 M64 59 q12 -4 24 0" stroke="${c}" stroke-width="1.4" opacity="0.45" fill="none"/>
<rect x="104" y="52" width="24" height="24" rx="5" fill="#d8b45c"/>
<path d="M128 57 q9 0 9 7 q0 7 -9 7" fill="none" stroke="#d8b45c" stroke-width="3"/>
<path d="M110 46 q-4 -6 0 -12 q4 -6 0 -12 M120 46 q-4 -6 0 -12 q4 -6 0 -12" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
<path d="M140 76 v-14 M140 66 q-8 -3 -9 -12 q8 2 9 12 M140 62 q8 -3 9 -12 q-8 2 -9 12" fill="${c}" stroke="${c}" stroke-width="1.6" stroke-linejoin="round" opacity="0.85"/></svg>`;
const BELL_SVG = c => `<svg viewBox="0 0 80 70"><circle cx="40" cy="36" r="30" fill="${c}" opacity="0.15"/><path d="M26 46 h28 l-4 -6 v-10 a10 10 0 0 0 -20 0 v10z" fill="${c}"/><circle cx="40" cy="50" r="4" fill="${c}"/><path d="M58 22 q6 6 4 14 M22 22 q-6 6 -4 14" fill="none" stroke="#d8b45c" stroke-width="3" stroke-linecap="round"/></svg>`;
function ringSvg(p, big, small, size = 170) {
  const r = size / 2 - 12, circ = 2 * Math.PI * r, off = circ * (1 - Math.max(0, Math.min(1, p)));
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(244,239,217,0.18)" stroke-width="14"/>
<circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="#d8b45c" stroke-width="14" stroke-linecap="round" stroke-dasharray="${circ.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" transform="rotate(-90 ${size / 2} ${size / 2})"/>
<text x="50%" y="48%" text-anchor="middle" font-family="Fraunces, serif" font-size="${(size * 0.24).toFixed(0)}" font-weight="600" fill="#f4efd9">${big}</text>
<text x="50%" y="64%" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="${(size * 0.075).toFixed(0)}" fill="#f4efd9" opacity="0.8">${small}</text></svg>`;
}
const SPRIG = `<svg width="120" height="60" viewBox="0 0 120 60"><path d="M4 52 C 40 40, 70 26, 116 8" stroke="#d8b45c" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
  [[24, 40, -60], [36, 40, 15], [54, 28, -55], [66, 28, 20], [84, 18, -50], [96, 16, 25]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="4" fill="#d8b45c" opacity="0.85" transform="rotate(${r} ${x} ${y})"/>`).join("") +
  `<circle cx="46" cy="34" r="4" fill="#f4efd9"/><circle cx="76" cy="22" r="4" fill="#f4efd9"/></svg>`;
const LOGO = `<div class="logo"><svg viewBox="0 0 48 48" width="46" height="46"><rect x="1" y="1" width="46" height="46" rx="13" fill="#d8b45c"/>
<path d="M10 20.5 L24 13 L38 20.5 L24 28 Z" fill="none" stroke="#2a2f1d" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M16 24 v7.5 c4.5 3.6 11.5 3.6 16 0 V24" fill="none" stroke="#2a2f1d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M38 20.5 v8" stroke="#2a2f1d" stroke-width="2.6" stroke-linecap="round"/></svg><div class="logo-t">IITM</div><div class="logo-s">Tracker</div></div>`;

// ── Charts (plain SVG) ──
function barChart(days) {
  // days: [{label, parts: {cid: hours}}]
  const W = 700, H = 230, padL = 30, padB = 26, n = days.length;
  const max = Math.max(1, ...days.map(d => Object.values(d.parts).reduce((a, b) => a + b, 0)));
  const top = Math.ceil(max);
  const bw = (W - padL - 10) / n;
  let g = "";
  for (let t = 0; t <= top; t += Math.max(1, Math.ceil(top / 4))) {
    const y = H - padB - (t / top) * (H - padB - 10);
    g += `<line x1="${padL}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#dcd9c2" stroke-dasharray="3 4"/><text x="${padL - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#767a63">${t}h</text>`;
  }
  days.forEach((d, i) => {
    let y = H - padB;
    const x = padL + i * bw + bw * 0.18, w = bw * 0.64;
    for (const [cid, h] of Object.entries(d.parts)) {
      if (!h) continue;
      const hh = (h / top) * (H - padB - 10);
      y -= hh;
      g += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hh.toFixed(1)}" rx="3" fill="${col(cid)}"><title>${esc(short(cid))}: ${h} h</title></rect>`;
    }
    g += `<text x="${(x + w / 2).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#767a63">${d.label}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">${g}</svg>`;
}
function lineChart(series) {
  // series: [{cid, pts:[{date, score}]}]
  const all = series.flatMap(s => s.pts);
  if (!all.length) return "";
  const W = 700, H = 220, padL = 34, padB = 26;
  const ts = all.map(p => toD(p.date).getTime());
  let t0 = Math.min(...ts), t1 = Math.max(...ts);
  if (t0 === t1) { t0 -= 864e5 * 3; t1 += 864e5 * 3; }
  const X = t => padL + 10 + (t - t0) / (t1 - t0) * (W - padL - 30);
  const Y = v => H - padB - v / 100 * (H - padB - 10);
  let g = "";
  for (const v of [0, 25, 50, 75, 100]) g += `<line x1="${padL}" x2="${W - 6}" y1="${Y(v)}" y2="${Y(v)}" stroke="#dcd9c2" stroke-dasharray="3 4"/><text x="${padL - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="11" fill="#767a63">${v}</text>`;
  const seen = new Set();
  for (const s of series) {
    const pts = s.pts.slice().sort((a, b) => a.date < b.date ? -1 : 1);
    const c = col(s.cid);
    g += `<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${pts.map(p => `${X(toD(p.date).getTime()).toFixed(1)},${Y(p.score).toFixed(1)}`).join(" ")}"/>`;
    for (const p of pts) {
      const x = X(toD(p.date).getTime());
      g += `<circle cx="${x.toFixed(1)}" cy="${Y(p.score).toFixed(1)}" r="4.5" fill="${c}" stroke="#f8f6ec" stroke-width="2"><title>${esc(short(s.cid))} · ${p.date} · ${p.score}%</title></circle>`;
      if (!seen.has(p.date)) { seen.add(p.date); g += `<text x="${x.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#767a63">${fDM(toD(p.date))}</text>`; }
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">${g}</svg>`;
}
const legend = ids => `<div class="chart-legend">${ids.map(id => `<span><i style="background:${col(id)}"></i>${esc(short(id))}</span>`).join("")}</div>`;
