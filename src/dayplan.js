// ═════════════ Day-by-day sprint (top of Planner) ═════════════
const DP_DAYS = iitmSprintSeed.days.map(d => d.date);
const DP_FIRST = toD(DP_DAYS[0]), DP_LAST = toD(DP_DAYS[DP_DAYS.length - 1]);
// Today, or the nearest sprint day when today is outside the sprint.
const dpToday = () => TODAY < DP_FIRST ? DP_DAYS[0] : (TODAY > DP_LAST ? DP_DAYS[DP_DAYS.length - 1] : TODAY_S);

function dayPlanner() {
  if (!U.dpSel) U.dpSel = dpToday();
  const { days, plannerOpen: open } = sprint.state, day = days.find(d => d.date === U.dpSel);
  let h = `<div class="sp-head dp-top"><button class="dp-toggle" data-act="dpToggle" aria-expanded="${open}">${ic(open ? "chevDown" : "right")}<span class="sec2">Day-by-day sprint</span><span class="muted">${days.filter(d => d.done).length} of ${days.length} days done</span></button>
    ${open ? `<button class="btn sm" data-act="dpToday">Jump to today</button>` : ""}</div>`;
  if (!open) return h;
  const pillsH = days.map(({ date, exam, done }) => {
    const d = toD(date), on = date === day.date;
    const cls = ["dp-day", exam && "exam", done && "done", date === TODAY_S && "today", on && "on"].filter(Boolean).join(" ");
    return `<button class="${cls}" data-act="dpDay" data-v="${date}" aria-pressed="${on}" aria-label="${fADM(d)}${exam ? ", " + exam : ""}${done ? ", done" : ""}"><small>${WD[wday(d)]}</small><b>${d.getDate()}</b><small>${exam || (done ? "✓" : MON[d.getMonth()])}</small></button>`;
  }).join("");
  const slots = day.slots.map(s => `<div class="tile2 sp-block" style="--c:${day.exam ? "var(--acc)" : sprintCol(s.title)}">
    <div class="kpi-l">${esc(s.label)}</div><div class="sp-course">${esc(s.title)}</div><div class="muted">${esc(s.topic)}</div>${s.verify ? `<div class="dp-verify">${chip(`${esc(s.verify)}: Verify portal syllabus`, "warn")}</div>` : ""}</div>`).join("");
  return h + `<div class="dp-days">${pillsH}</div>
    <div class="sp-head dp-sel"><div><b>${fADM(toD(day.date))}</b> <span class="muted">· ${esc(day.title)}</span></div>
      <label class="dp-done"><input type="checkbox" data-chg="dpDone" data-d="${day.date}"${day.done ? " checked" : ""}>Day done</label></div>
    <div class="grid g${day.slots.length}">${slots}</div>${day.note ? `<div class="muted dp-note">${esc(day.note)}</div>` : ""}${dpResources()}`;
}
function dpResources() {
  const head = `<button class="dp-toggle dp-res-t" data-act="dpResources" aria-expanded="${U.dpRes}">${ic(U.dpRes ? "chevDown" : "right")}<b>Resources</b></button>`;
  if (!U.dpRes) return head;
  return head + `<div class="card grid g3">${sprint.state.resources.map(r => `<div><h4>${esc(r.course)}</h4>${r.links.map(([name, url]) =>
    `<a class="dp-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`).join("")}</div>`).join("")}</div>`;
}
