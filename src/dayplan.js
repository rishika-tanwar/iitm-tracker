// ═════════════ Day-by-day sprint (top of Planner) ═════════════
const DP_FIRST = toD(iitmDayPlan[0].from), DP_LAST = toD(iitmDayPlan[iitmDayPlan.length - 1].to);
const DP_DAYS = Array.from({ length: diffD(DP_LAST, DP_FIRST) + 1 }, (_, i) => iso(addD(DP_FIRST, i)));
const dpPhase = day => iitmDayPlan.find(p => day >= p.from && day <= p.to);
// Today, or the nearest sprint day when today is outside the sprint.
const dpToday = () => TODAY < DP_FIRST ? DP_DAYS[0] : (TODAY > DP_LAST ? DP_DAYS[DP_DAYS.length - 1] : TODAY_S);

const dpLinks = keys => (keys || []).map(k => `<a class="dp-link" href="${esc(iitmLinks[k][1])}" target="_blank" rel="noopener">${esc(iitmLinks[k][0])}</a>`).join("");

let dayPlan;
function setDayPlan(d) {
  const done = d && d.done && typeof d.done === "object" ? d.done : {};
  dayPlan = { done: Object.fromEntries(DP_DAYS.filter(k => done[k] === true).map(k => [k, true])), open: !d || d.open !== false };
}
function loadDayPlan() {
  try { setDayPlan(JSON.parse(localStorage.getItem(IITM_PLANNER_STORAGE_KEY))); } catch (e) { setDayPlan(null); }
}
function saveDayPlan() {
  try { localStorage.setItem(IITM_PLANNER_STORAGE_KEY, JSON.stringify(dayPlan)); }
  catch (e) { toast("Couldn't save: browser storage is full or blocked"); }
}
loadDayPlan();

function dayPlanner() {
  if (!U.dpSel) U.dpSel = dpToday();
  const sel = U.dpSel, phase = dpPhase(sel), nDone = Object.keys(dayPlan.done).length;
  let h = `<div class="sp-head dp-top"><button class="dp-toggle" data-act="dpToggle" aria-expanded="${dayPlan.open}">${ic(dayPlan.open ? "chevDown" : "right")}<span class="sec2">Day-by-day sprint</span><span class="muted">${nDone} of ${DP_DAYS.length} days done</span></button>
    ${dayPlan.open ? `<button class="btn sm" data-act="dpToday">Jump to today</button>` : ""}</div>`;
  if (!dayPlan.open) return h;
  const days = DP_DAYS.map(k => {
    const d = toD(k), { exam } = dpPhase(k), done = dayPlan.done[k];
    const cls = ["dp-day", exam && "exam", done && "done", k === TODAY_S && "today", k === sel && "on"].filter(Boolean).join(" ");
    return `<button class="${cls}" data-act="dpDay" data-v="${k}" aria-pressed="${k === sel}" aria-label="${fADM(d)}${exam ? ", " + exam : ""}${done ? ", done" : ""}"><small>${WD[wday(d)]}</small><b>${d.getDate()}</b><small>${exam || (done ? "✓" : MON[d.getMonth()])}</small></button>`;
  }).join("");
  const slots = phase.slots.map(s => `<div class="tile2 sp-block dp-slot" style="--c:${phase.exam ? "var(--acc)" : sprintCol(s.course)}">
    <div class="kpi-l">${esc(s.label)}</div><div class="sp-course">${esc(s.course)}</div><div class="dp-topic">${esc(s.topic)}</div>
    ${s.also ? `<div class="muted">Also: ${esc(s.also)}</div>` : ""}${s.steps ? `<ul class="dp-steps">${s.steps.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
    ${s.links ? `<div class="dp-links">${dpLinks(s.links)}</div>` : ""}</div>`).join("");
  const notes = (phase.notes || []).filter(n => !n.from || (sel >= n.from && sel <= n.to)).map(n => `<div class="muted dp-note">${esc(n.text)}</div>`).join("");
  return h + `<div class="dp-days">${days}</div>
    <div class="sp-head dp-sel"><div><b>${fADM(toD(sel))}</b> <span class="muted">· ${esc(phase.title)}</span></div>
      <label class="dp-done"><input type="checkbox" data-chg="dpDone" data-d="${sel}"${dayPlan.done[sel] ? " checked" : ""}>Day done</label></div>
    <div class="grid ${phase.exam ? "g3" : "g4"}">${slots}</div>${notes}${dpSources()}`;
}
function dpSources() {
  const head = `<button class="dp-toggle dp-src-t" data-act="dpSources" aria-expanded="${!!U.dpSrc}">${ic(U.dpSrc ? "chevDown" : "right")}<b>Study rules and video links by topic</b></button>`;
  if (!U.dpSrc) return head;
  const groups = iitmSources.map(g => `<div><h4>${esc(g.course)}</h4>${g.rows.map(([wk, topic, keys]) =>
    `<div class="dp-row"><b>${esc(wk)}</b><div>${esc(topic)}<div class="dp-links">${dpLinks(keys)}</div></div></div>`).join("")}</div>`).join("");
  return head + `<div class="card"><ul class="dp-steps dp-rules">${iitmStudyRules.map(r => `<li>${esc(r)}</li>`).join("")}</ul><div class="grid g2">${groups}</div></div>`;
}
