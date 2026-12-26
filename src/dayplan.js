// ═════════════ Day-by-day sprint (top of Planner) ═════════════
const DP_DAYS = iitmSprintSeed.days.map(d => d.date);
const DP_FIRST = toD(DP_DAYS[0]), DP_LAST = toD(DP_DAYS[DP_DAYS.length - 1]);
// Until 4:00 AM it still counts as the day before: 12:45 AM on 27 Dec is "2026-12-26 24:45".
const dpNow = () => {
  const n = now(), late = n.getHours() < 4;
  return `${iso(late ? addD(toD(iso(n)), -1) : n)} ${pad(n.getHours() + (late ? 24 : 0))}:${pad(n.getMinutes())}`;
};
const dpDate = () => dpNow().slice(0, 10);
// Today, or the nearest sprint day when today is outside the sprint.
const dpToday = () => { const t = dpDate(), last = DP_DAYS[DP_DAYS.length - 1]; return t < DP_DAYS[0] ? DP_DAYS[0] : t > last ? last : t; };
const TIME_NAME = { afternoon: "Afternoon", evening: "Evening", night: "Night", late: "Late night" };
const dpWhen = id => { const [d, t] = id.split("/"); return `${fADM(toD(d))}, ${TIME_NAME[t]}`; };
const dpExam = id => neededFor(sprint.state.days, id, sprint.state.examWindow) === sprint.state.examWindow.oppe2Date ? "OPPE 2" : "the End Term";
// Everything on a day that can still be marked not done: its own slots, plus topics moved to it.
function dpOpenItems(date) {
  const { days, missed } = sprint.state;
  const own = days.find(d => d.date === date).slots.filter(s => s.movable).map(s => `${date}/${s.time}`).filter(id => !missed.some(m => m.id === id));
  return own.concat(missed.filter(m => m.to && m.to.startsWith(date)).map(m => m.id));
}
function markMissed(ids, date) {
  sprint.markNotDone(ids, date, dpNow()); render();
  const list = sprint.state.missed.filter(m => ids.includes(m.id)), left = list.filter(m => !m.to).length;
  toast(left ? `${left} of ${list.length} couldn't fit before the exam. See the Not done tab.` : list.length === 1 ? `Moved to ${dpWhen(list[0].to)}` : `${list.length} topics moved to coming days`);
}

function dayPlanner() {
  if (!U.dpSel) U.dpSel = dpToday();
  const { days, missed, plannerOpen: open } = sprint.state, day = days.find(d => d.date === U.dpSel);
  let h = `<div class="sp-head dp-top"><button class="dp-toggle" data-act="dpToggle" aria-expanded="${open}">${ic(open ? "chevDown" : "right")}<span class="sec2">Day-by-day sprint</span><span class="muted">${days.filter(d => d.done).length} of ${days.length} days done</span></button>
    ${open ? `<button class="btn sm" data-act="dpToday">Jump to today</button>` : ""}</div>`;
  if (!open) return h;
  const waiting = missed.filter(m => !m.to || !hasStarted(m.to, dpNow())).length;
  h += `<div class="seg-c dp-tabs">${[["days", "Day plan"], ["missed", `Not done${waiting ? " · " + waiting : ""}`]].map(([v, l]) => `<button class="${U.dpTab === v ? "on" : ""}" data-act="dpTab" data-v="${v}" aria-pressed="${U.dpTab === v}">${l}</button>`).join("")}</div>`;
  if (U.dpTab === "missed") return h + dpMissedList();
  const pillsH = days.map(({ date, exam, done }) => {
    const d = toD(date), on = date === day.date;
    const cls = ["dp-day", exam && "exam", done && "done", date === dpDate() && "today", missed.some(m => m.to && m.to.startsWith(date)) && "extra", on && "on"].filter(Boolean).join(" ");
    return `<button class="${cls}" data-act="dpDay" data-v="${date}" aria-pressed="${on}" aria-label="${fADM(d)}${exam ? ", " + exam : ""}${done ? ", done" : ""}${missed.some(m => m.to && m.to.startsWith(date)) ? ", has a catch-up" : ""}"><small>${WD[wday(d)]}</small><b>${d.getDate()}</b><small>${exam || (done ? "✓" : MON[d.getMonth()])}</small></button>`;
  }).join("");
  const catchUp = id => {
    const m = missed.find(x => x.to === id);
    if (!m) return "";
    const s = findSlot(days, m.id);
    return `<div class="dp-extra"><div class="kpi-l">Catch up · from ${fDM(toD(m.id.slice(0, 10)))}</div><b>${esc(s.title)}</b><div class="muted">${esc(s.topic)}</div>
      <button class="btn sm" data-act="dpMiss" data-id="${m.id}" data-d="${day.date}">Not done</button></div>`;
  };
  // Empty times appear only when a missed topic has moved there.
  const extra = day.free.filter(t => missed.some(m => m.to === `${day.date}/${t}`)).map(t => ({ time: t, label: sprint.state.dailyBlocks.find(b => b.id === t).label }));
  const times = Object.keys(TIME_NAME), list = [...day.slots, ...extra];
  if (extra.length) list.sort((a, b) => times.indexOf(a.time) - times.indexOf(b.time));
  const slots = list.map(s => {
    const id = `${day.date}/${s.time}`, m = s.title && s.time ? missed.find(x => x.id === id) : null;
    const color = day.exam ? "var(--acc)" : s.title ? sprintCol(s.title) : "var(--acc)";
    const own = !s.title ? "" : `<div class="sp-course">${esc(s.title)}</div><div class="muted">${esc(s.topic)}</div>${s.verify ? `<div class="dp-verify">${chip(`${esc(s.verify)}: Verify portal syllabus`, "warn")}</div>` : ""}`;
    const action = m ? `<div class="dp-act"><span class="muted">${m.to ? `Moved to ${dpWhen(m.to)}` : `No room before ${dpExam(m.id)}`}</span><button class="btn sm" data-act="dpUndo" data-id="${id}">Undo</button></div>`
      : s.movable ? `<div class="dp-act"><button class="btn sm" data-act="dpMiss" data-id="${id}" data-d="${day.date}">Not done</button></div>` : "";
    return `<div class="tile2 sp-block dp-slot" style="--c:${color}"><div class="kpi-l">${esc(s.label)}</div><div${m ? ' class="dp-missed"' : ""}>${own}</div>${action}${s.time ? catchUp(id) : ""}</div>`;
  }).join("");
  return h + `<div class="dp-days">${pillsH}</div>
    <div class="sp-head dp-sel"><div><b>${fADM(toD(day.date))}</b> <span class="muted">· ${esc(day.title)}</span></div>
      <div class="dp-right">${dpOpenItems(day.date).length > 1 ? `<button class="btn sm" data-act="dpMissDay" data-d="${day.date}">Whole day not done</button>` : ""}<label class="dp-done"><input type="checkbox" data-chg="dpDone" data-d="${day.date}"${day.done ? " checked" : ""}>Day done</label></div></div>
    <div class="grid g${list.length}">${slots}</div>${dpResources()}`;
}
function dpMissedList() {
  const { days, missed } = sprint.state;
  if (!missed.length) return `<div class="card muted">Nothing here. If you miss a slot, press <b>Not done</b> on it and it moves to a coming day. Anything you don't mark counts as done.</div>`;
  const rows = [...missed].sort((a, b) => a.id < b.id ? -1 : 1).map(m => {
    const s = findSlot(days, m.id), past = m.to && hasStarted(m.to, dpNow()), date = m.to && m.to.slice(0, 10);
    const status = !m.to ? chip(`No room before ${dpExam(m.id)}`, "bad") : past && date < dpDate() ? chip("Caught up", "ok") : chip(`${fADM(toD(date))}, ${TIME_NAME[m.to.split("/")[1]]}`, "warn");
    return `<div class="row"><div><b>${esc(s.title)}</b><div class="muted">${esc(s.topic)} · missed ${fADM(toD(m.id.slice(0, 10)))}</div></div>
      <div class="dp-right">${status}${m.to ? `<button class="btn sm" data-act="dpOpen" data-v="${date}">Open day</button>` : ""}<button class="btn sm" data-act="dpUndo" data-id="${m.id}">Undo</button></div></div>`;
  }).join("");
  const stuck = missed.some(m => !m.to) ? `<div class="muted dp-note">Topics with no room need spare time of your own, or you can choose to skip them.</div>` : "";
  return `<div class="card">${rows}</div>${stuck}`;
}
function dpResources() {
  const head = `<button class="dp-toggle dp-res-t" data-act="dpResources" aria-expanded="${U.dpRes}">${ic(U.dpRes ? "chevDown" : "right")}<b>Resources</b></button>`;
  if (!U.dpRes) return head;
  return head + `<div class="card grid g3">${sprint.state.resources.map(r => `<div><h4>${esc(r.course)}</h4>${r.links.map(([name, url]) =>
    `<a class="dp-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`).join("")}</div>`).join("")}</div>`;
}
