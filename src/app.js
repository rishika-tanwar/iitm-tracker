// ═════════════ Render ═════════════
const RENDER = { Home: pageHome, Courses: pageCourses, Tasks: pageTasks, Notes: pageNotes, Planner: pagePlanner, Timelines: pageTimelines, Study: pageStudy, CGPA: pageCgpa, Criteria: pageCriteria, Degree: pageDegree };
function renderRail() {
  document.getElementById("nav").innerHTML = PAGES.map(p => `<button class="${p === U.page ? "on" : ""}" data-act="go" data-v="${p}">${ic(PAGE_IC[p])}<span>${p}</span></button>`).join("");
}
function render(keepScroll = true) {
  TODAY = toD(iso(now())); TODAY_S = iso(TODAY);
  const y = window.scrollY;
  renderRail();
  const body = RENDER[U.page]();
  const head = U.page === "Home" ? "" : `<div class="pg-k">IITM BS · Foundation Term 2</div><h1 class="pg-h">${U.page}</h1>`;
  document.getElementById("page").innerHTML = (U.page === "Home" ? headsUp() : "") + head + body;
  if (keepScroll) window.scrollTo(0, y);
  tickClock();
}
function go(p, anchor) {
  U.page = p; location.hash = p.toLowerCase();
  render(false); window.scrollTo(0, 0);
  if (anchor) setTimeout(() => { const el = document.getElementById(anchor); if (el) el.scrollIntoView({ behavior: "smooth" }); }, 30);
}
const commit = (msg) => { save(); render(); if (msg) toast(msg); };
const course = () => currentAll().find(c => c.id === U.crsSel);

// ═════════════ Click actions ═════════════
const ACT = {
  go: el => go(el.dataset.v, el.dataset.anchor),
  pick: el => { U[el.dataset.k] = el.dataset.v; render(); },
  openCourse: el => { U.crsSel = el.dataset.v; go("Courses"); },
  hideHint: () => { S.settings.hide_import_hint = true; commit(); },
  hideRem: () => { sessionStorage.setItem("rem_hidden", "1"); render(); },
  toggleRail: () => document.body.classList.toggle("rail-off"),
  startTimer: el => {
    const kp = el.dataset.kp, c = document.getElementById(kp + "_c").value, p = document.getElementById(kp + "_p").value;
    const m = document.getElementById(kp + "_m");
    const n = now();
    S.study_timer = { course_id: c, start_ts: `${iso(n)}T${pad(n.getHours())}:${pad(n.getMinutes())}:${pad(n.getSeconds())}`, mode: m ? m.value : "pomodoro", target_mins: Number(p) };
    rang = false; commit();
  },
  stopTimer: () => {
    const tm = S.study_timer, cid = tm.course_id;
    let sec = Math.max(0, (Date.now() - parseTs(tm.start_ts).getTime()) / 1000);
    if (tm.mode === "pomodoro") sec = Math.min(sec, tm.target_mins * 60);
    const day = S.study_log[TODAY_S] || {};
    day[cid] = r2(Number(day[cid] || 0) + sec / 3600);
    S.study_log[TODAY_S] = day; S.study_timer = {};
    commit(`Logged ${Math.round(sec / 60)} min of ${short(cid)}`);
  },
  discardTimer: () => { S.study_timer = {}; commit(); },
  delTask: el => { S.tasks.splice(Number(el.dataset.i), 1); commit(); },
  clearDone: () => { S.tasks = S.tasks.filter(t => !t.done); commit(); },
  delLink: el => { (S.my_links[U.notesSel] || []).splice(Number(el.dataset.i), 1); commit(); },
  delRem: el => { S.reminders.splice(Number(el.dataset.i), 1); commit(); },
  delTl: el => { S.timeline.splice(Number(el.dataset.i), 1); commit(); },
  addTl: () => { S.timeline.push({ event: "New date", date: iso(addD(TODAY, 7)), type: "deadline" }); commit(); },
  ttMonth: el => { const m = U.ttMonth; U.ttMonth = new Date(m.getFullYear(), m.getMonth() + Number(el.dataset.v), 1); U.ttWeek = null; render(); },
  ttWeek: el => { U.ttWeek = el.dataset.v; render(); },
  ttTab: el => { U.ttTab = el.dataset.v; render(); },
  copyPlan: el => {
    const ws = toD(el.dataset.v);
    for (let i = 0; i < 7; i++) { const d = addD(ws, i); S.timetable[iso(d)] = suggestedPlan(d); }
    U.ttTab = "mine"; commit("Suggested plan copied. You can still edit it in My plan.");
  },
  saveHours: () => {
    const d = {};
    document.querySelectorAll("[data-hours]").forEach(e => { d[e.dataset.hours] = Math.max(0, Math.min(24, Number(e.value) || 0)); });
    S.study_log[TODAY_S] = d; commit("Hours saved");
  },
  delMock: el => { S.mocks.splice(Number(el.dataset.i), 1); commit(); },
  examMax: el => { const m = Number(el.dataset.v); for (const f of ["q1", "q2", "et"]) S.settings.exam_max[f] = m; commit(); },
  addCourse: () => { S.courses.push(migrateCourse({ id: "c_" + Date.now(), name: "New course", term: "Term 3", level: "Foundation", credits: 4, status: "Planned", grade: "" })); commit(); },
  delCourse: el => {
    const c = S.courses[Number(el.dataset.i)];
    if (c.term === CURRENT_TERM && c.status !== "Planned") { toast("Current-term courses can't be removed here"); return; }
    S.courses.splice(Number(el.dataset.i), 1); commit();
  },
  backup: () => {
    const full = {
      courses: S.courses, reminders: S.reminders, notes: S.notes, study_log: S.study_log, study_timer: S.study_timer, study_plan: S.study_plan,
      settings: S.settings, term_dates: S.timeline, tasks: S.tasks, my_links: S.my_links, timetable: S.timetable, mock_tests: S.mocks, sprint: sprint.state,
    };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(full, null, 2)], { type: "application/json" }));
    a.download = `iitm_backup_${TODAY_S}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  },
  pickFolder: () => document.getElementById("pick_dir").click(),
  pickFiles: () => document.getElementById("pick_files").click(),
  dpMiss: el => markMissed([el.dataset.id], el.dataset.d),
  dpMissDay: el => markMissed(dpOpenItems(el.dataset.d), el.dataset.d),
  dpUndo: el => { sprint.undoNotDone(el.dataset.id, dpNow()); render(); },
  dpTab: el => { U.dpTab = el.dataset.v; render(); },
  dpOpen: el => { U.dpTab = "days"; U.dpSel = el.dataset.v; render(); },
  dpDay: el => { U.dpSel = el.dataset.v; render(); },
  dpToggle: () => { sprint.togglePlanner(); render(); },
  dpResources: () => { U.dpRes = !U.dpRes; render(); },
  dpToday: () => {
    U.dpTab = "days"; U.dpSel = dpToday(); render();
    if (U.dpSel !== dpDate()) toast(dpDate() < U.dpSel ? `The sprint starts on ${fDM(DP_FIRST)}` : `The sprint ended on ${fDM(DP_LAST)}`);
  },
  askResetSprint: () => openDlg("Reset the sprint plan?", `<p class="muted">This unticks every timeline, checklist item and Planner day, clears everything marked not done, and puts the original plan back. Your marks, notes and everything else stay as they are.</p>
    <button class="btn pri w" data-act="resetSprint" type="button">Reset to seed</button>`),
  resetSprint: () => { sprint.resetToSeed(); document.getElementById("dlg").close(); render(); toast("Sprint plan reset"); },
  quickTask: () => openDlg("Add a task", addTaskForm()),
  quickRem: () => openDlg("Add a reminder", remForm()),
  closeDlg: () => document.getElementById("dlg").close(),
};

// ═════════════ Change / input handlers ═════════════
const CHG = {
  taskDone: el => { S.tasks[Number(el.dataset.i)].done = el.checked; commit(); },
  dpDone: el => { sprint.toggleDay(el.dataset.d); render(); },
  sprintMilestone: el => { sprint.toggleMilestone(el.dataset.id); render(); },
  sprintItem: el => { sprint.toggleChecklistItem(el.dataset.id); render(); },
  eve: el => { S.study_plan.eve = S.study_plan.eve || {}; const s = S.study_plan.eve[el.dataset.d] = S.study_plan.eve[el.dataset.d] || {}; s[el.dataset.k] = el.checked; save(); },
  crsElig: el => { const c = course(); c[el.dataset.f] = el.value === "" ? null : el.value === "yes"; commit(); },
  crsNum: el => {
    const c = course(), mx = Number(el.dataset.max);
    let v = el.value === "" ? null : Math.max(0, Math.min(mx, Number(el.value)));
    if (el.dataset.f === "bonus" && v === null) v = 0;
    c[el.dataset.f] = v; commit();
  },
  crsTarget: el => { course().target = el.value; commit(); },
  crsFinal: el => { const c = course(); if (el.value) { c.status = "Completed"; c.grade = el.value; } else { c.status = "In Progress"; c.grade = ""; } commit(); },
  assume: el => { U.assume[U.crsSel] = U.assume[U.crsSel] || {}; U.assume[U.crsSel][el.dataset.f] = Number(el.value); render(); },
  cgTarget: el => { U.cgTarget = Number(el.value); render(); },
  sim: el => { U.sim[el.dataset.id] = el.value; render(); },
  tl: el => {
    const e = S.timeline[Number(el.dataset.i)];
    if (el.dataset.f === "date" && !el.value) return;
    e[el.dataset.f] = el.dataset.f === "event" ? (el.value.trim() || e.event) : el.value; commit();
  },
  plan: el => {
    const d = toD(el.dataset.d), key = el.dataset.d;
    const p = { ...Object.fromEntries(SLOTS.map(s => [s, ""])), ...planFor(d) };
    p[el.dataset.s] = el.value; S.timetable[key] = p; save();
  },
  goal: el => { const v = Number(el.value); if (v > 0) { S.settings[el.dataset.f] = v; commit(); } },
  ck: el => { const k = el.dataset.k; S.study_plan.checklists = S.study_plan.checklists || {}; const st = S.study_plan.checklists[k] = S.study_plan.checklists[k] || {}; st[el.dataset.it] = el.checked; commit(); },
  rev: el => {
    S.study_plan.progress = S.study_plan.progress || {};
    const sp = S.study_plan.progress[U.revSel] = S.study_plan.progress[U.revSel] || {};
    const w = sp[el.dataset.w] = sp[el.dataset.w] || {};
    const f = el.dataset.f;
    w[f] = f === "theory" ? el.checked : (f === "pyqs" ? Math.max(0, parseInt(el.value) || 0) : el.value);
    if (f === "theory") commit(); else save();
  },
  name: el => { S.settings.name = el.value.trim(); save(); toast("Saved"); },
  crow: el => {
    const c = S.courses[Number(el.dataset.i)], f = el.dataset.f;
    if (f === "credits") c.credits = Math.max(0, parseInt(el.value) || 0);
    else if (f === "name") c.name = el.value.trim() || c.name;
    else c[f] = el.value;
    if (f === "grade" && el.value && c.status !== "Completed") c.status = "Completed";
    S.courses[Number(el.dataset.i)] = migrateCourse(c); commit();
  },
};
let noteT;
const INP = {
  assumeOut: el => { const o = document.querySelector(`[data-out="as_${el.dataset.f}"]`); if (o) o.textContent = el.value; },
  cgOut: el => { const o = document.querySelector('[data-out="cg"]'); if (o) o.textContent = Number(el.value).toFixed(2); },
  note: el => {
    const sel = U.notesSel;
    S.notes[sel] = el.value;
    const n = now();
    S.notes[sel + "::edited"] = `${fDM(n)}, ${pad(n.getHours())}:${pad(n.getMinutes())}`;
    const words = el.value.trim() ? el.value.trim().split(/\s+/).length : 0;
    document.getElementById("note_meta").textContent = `${words} words · last edited ${time12(S.notes[sel + "::edited"])}`;
    clearTimeout(noteT); noteT = setTimeout(save, 400);
  },
};
const FORMS = {
  addTask: f => {
    const d = new FormData(f), title = String(d.get("title")).trim();
    if (!title) return;
    S.tasks.push({ title, course: d.get("course") || "", due: d.get("due") || "", done: false });
    document.getElementById("dlg").close(); commit("Task added");
  },
  addRem: f => {
    const d = new FormData(f), ev = String(d.get("event")).trim();
    if (!ev || !d.get("date")) return;
    S.reminders.push({ event: ev, date: d.get("date") });
    document.getElementById("dlg").close(); commit("Reminder added");
  },
  addLink: f => {
    const d = new FormData(f), t = String(d.get("title")).trim(); let u = String(d.get("url")).trim();
    if (!t || !u) return;
    if (!u.includes("://")) u = "https://" + u;
    (S.my_links[U.notesSel] = S.my_links[U.notesSel] || []).push({ title: t, url: u });
    commit("Link saved");
  },
  addCk: f => {
    const it = String(new FormData(f).get("item")).trim(), k = f.dataset.k;
    if (!it) return;
    S.study_plan.custom_checklists = S.study_plan.custom_checklists || {};
    (S.study_plan.custom_checklists[k] = S.study_plan.custom_checklists[k] || []).push(it);
    commit();
  },
  addMock: f => {
    const d = new FormData(f);
    S.mocks.push({ course: d.get("course"), kind: d.get("kind"), score: Math.max(0, Math.min(100, Number(d.get("score")) || 0)), date: d.get("date") || TODAY_S, note: String(d.get("note") || "").trim() });
    commit("Score logged");
  },
};
function openDlg(title, html) {
  const dl = document.getElementById("dlg");
  dl.innerHTML = `<h3>${title}</h3>${html}<button class="btn w" style="margin-top:8px" data-act="closeDlg" type="button">Cancel</button>`;
  dl.showModal();
}

// ═════════════ Import ═════════════
const FILE_KEYS = {
  "courses_term2.json": "courses", "reminders.json": "reminders", "notes.json": "notes", "study_log.json": "study_log",
  "study_timer.json": "study_timer", "study_plan.json": "study_plan", "settings.json": "settings", "term_dates.json": "timeline",
  "tasks.json": "tasks", "my_links.json": "my_links", "timetable.json": "timetable", "mock_tests.json": "mocks",
};
async function importFiles(list) {
  const files = [...list].filter(f => f.name.toLowerCase().endsWith(".json"));
  // Only the top-level data folder, never data_backup_* or data_set_aside_* copies inside it.
  const top = files.filter(f => !f.webkitRelativePath || f.webkitRelativePath.split("/").length <= 2);
  const data = {}; let n = 0;
  for (const f of top) {
    let j; try { j = JSON.parse(await f.text()); } catch (e) { continue; }
    const key = FILE_KEYS[f.name.toLowerCase()];
    if (key) { data[key] = j; n++; }
    else if (j && typeof j === "object" && !Array.isArray(j) && ("courses" in j || "term_dates" in j)) {
      for (const [k, v] of Object.entries(j)) data[k === "term_dates" ? "timeline" : (k === "mock_tests" ? "mocks" : k)] = v;
      n++;
    }
  }
  if (!n) { toast("No tracker files found there. Pick the data folder or a backup file."); return; }
  if (data.sprint) { sprint.replaceState(data.sprint); delete data.sprint; }
  delete data.day_plan; // from backups made before the sprint and its days shared one key
  const hadClear = data.settings && data.settings.cleared_asg_et;
  S = normalise({ ...data, settings: { ...(data.settings || {}), name: (data.settings || {}).name || S.settings.name } });
  S.settings.hide_import_hint = true; delete S.settings.fresh;
  save(); render();
  toast(`Imported ${n} file${n > 1 ? "s" : ""}${hadClear ? "" : " · weekly assignments and End Term marks cleared"}`);
}

// ═════════════ Boot ═════════════
document.addEventListener("click", e => {
  const el = e.target.closest("[data-act]");
  if (el && ACT[el.dataset.act]) { e.preventDefault(); ACT[el.dataset.act](el, e); }
});
document.addEventListener("change", e => { const el = e.target.closest("[data-chg]"); if (el && CHG[el.dataset.chg]) CHG[el.dataset.chg](el, e); });
document.addEventListener("input", e => { const el = e.target.closest("[data-inp]"); if (el && INP[el.dataset.inp]) INP[el.dataset.inp](el, e); });
document.addEventListener("submit", e => { const f = e.target.closest("[data-form]"); if (f && FORMS[f.dataset.form]) { e.preventDefault(); FORMS[f.dataset.form](f, e); } });
window.addEventListener("storage", e => { if (e.key === STORE_KEY) { load(); render(); } else if (e.key === IITM_SPRINT_STORAGE_KEY) { sprint.reload(); render(); } });
window.addEventListener("hashchange", () => { const p = PAGES.find(x => x.toLowerCase() === location.hash.slice(1)); if (p && p !== U.page) { U.page = p; render(false); } });

load();
document.getElementById("logo").innerHTML = LOGO;
{ const p = PAGES.find(x => x.toLowerCase() === location.hash.slice(1)); if (p) U.page = p; }
document.getElementById("pick_dir").addEventListener("change", e => { importFiles(e.target.files); e.target.value = ""; });
document.getElementById("pick_files").addEventListener("change", e => { importFiles(e.target.files); e.target.value = ""; });
render(false);
setInterval(tickClock, 1000);
// Refresh once a minute so dates, countdowns and the greeting stay current (skip while typing).
setInterval(() => { const a = document.activeElement; if (!a || !["INPUT", "TEXTAREA", "SELECT"].includes(a.tagName)) render(); }, 60000);
