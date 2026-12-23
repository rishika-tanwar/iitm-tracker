// ── UI state (not saved) ──
const U = { page: "Home", crsSel: null, notesSel: null, revSel: null, dpSel: null, dpRes: false, dpTab: "days", ttMonth: null, ttWeek: null, ttTab: "mine", assume: {}, cgTarget: null, sim: {} };
const PAGES = ["Home", "Courses", "Tasks", "Notes", "Planner", "Timelines", "Study", "CGPA", "Criteria", "Degree"];
const PAGE_IC = { Home: "home", Courses: "book", Tasks: "task", Notes: "note", Planner: "cal", Timelines: "flag", Study: "timer", CGPA: "calc", Criteria: "rules", Degree: "cap" };

const pills = (kind, sel) => `<div class="pills">${currentAll().map(c =>
  `<button class="pill-b${c.id === sel ? " on" : ""}" style="--cc:${col(c.id)}" data-act="pick" data-k="${kind}" data-v="${c.id}">${subjIc(c.id)}${esc(short(c.id))}</button>`).join("")}</div>`;

// ═════════════ Focus timer ═════════════
function parseTs(s) { return new Date(String(s).replace(/(\.\d{3})\d+/, "$1")); }
function focusWidget(kp, compact) {
  const tm = S.study_timer;
  const opts = currentAll().map(c => opt(c.id, short(c.id), false)).join("");
  const mins = [25, 50, 15, 45, 60].map(m => opt(m, m + " min", false)).join("");
  if (tm && tm.start_ts && tm.course_id) {
    const cid = tm.course_id;
    if (compact) return `<div class="clk" data-clock>00:00</div><div style="color:#c9cf9c;font-size:0.88rem">${esc(short(cid))} · ${tm.mode === "pomodoro" ? tm.target_mins + " min focus" : "stopwatch"}</div>
      <div style="display:flex;gap:8px;margin-top:auto"><button class="btn gold" style="flex:3" data-act="stopTimer">Stop &amp; save</button><button class="btn" style="flex:1" data-act="discardTimer">Discard</button></div>`;
    return `<div class="tbox" style="--cc:${col(cid)}"><div><div class="kpi-l">Studying now</div><div style="font-size:1.25rem;font-weight:800">${esc(short(cid))}</div><div class="muted" data-clock-sub></div></div><div class="clk" data-clock>00:00</div></div>
      <div style="display:flex;gap:8px"><button class="btn pri" style="flex:3" data-act="stopTimer">Stop &amp; save</button><button class="btn" style="flex:1" data-act="discardTimer">Discard</button></div>`;
  }
  if (compact) return `<div style="display:grid;grid-template-columns:1.45fr 1fr;gap:8px"><select class="in" id="${kp}_c">${opts}</select><select class="in" id="${kp}_p">${mins}</select></div>
    <button class="btn gold w" data-act="startTimer" data-kp="${kp}">${ic("play")} Start focus</button>`;
  return `<div class="fr"><div><label class="f">Course</label><select class="in" id="${kp}_c">${opts}</select></div></div>
    <div class="fr g2 grid"><div><label class="f">Mode</label><select class="in" id="${kp}_m">${opt("pomodoro", "Pomodoro")}${opt("stopwatch", "Stopwatch")}</select></div>
    <div><label class="f">Minutes</label><select class="in" id="${kp}_p">${mins}</select></div></div>
    <button class="btn pri w" data-act="startTimer" data-kp="${kp}">${ic("play")} Start focus</button>`;
}
let rang = false;
function tickClock() {
  const tm = S.study_timer;
  if (!tm || !tm.start_ts) return;
  const st = parseTs(tm.start_ts).getTime();
  let t, txt;
  if (tm.mode === "pomodoro") {
    t = Math.floor((st + tm.target_mins * 60000 - Date.now()) / 1000);
    if (t <= 0) {
      txt = "Done ✓";
      document.querySelectorAll("[data-clock-sub]").forEach(e => e.textContent = "Focus block complete. Press Stop & save.");
      if (!rang) { rang = true; try { const c = new AudioContext(), o = c.createOscillator(); o.connect(c.destination); o.start(); o.stop(c.currentTime + 0.4); } catch (e) { } }
    }
  } else t = Math.floor((Date.now() - st) / 1000);
  if (txt === undefined) { t = Math.max(0, t); const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; txt = (h ? pad(h) + ":" : "") + pad(m) + ":" + pad(s); }
  document.querySelectorAll("[data-clock]").forEach(e => e.textContent = txt);
}

// ═════════════ Home ═════════════
function taskRow(i, t, compact) {
  let tag = "";
  if (t.due) {
    const left = diffD(toD(t.due), TODAY);
    tag = chip(left >= 0 ? daysTxt(left) : `${-left}d overdue`, left < 1 ? "bad" : (left <= 3 ? "warn" : "muted"));
  }
  const subj = (!compact && t.course) ? `<span class="muted"><span class="sdot" style="background:${col(t.course)}"></span>${esc(short(t.course))}</span>` : "";
  return `<div class="task${t.done ? " done" : ""}"><input type="checkbox" data-chg="taskDone" data-i="${i}"${t.done ? " checked" : ""}>
    <div class="t"><b>${esc(t.title)}</b> ${subj} ${tag}</div>${compact ? "" : `<button class="x" title="Delete task" data-act="delTask" data-i="${i}">✕</button>`}</div>`;
}
function pageHome() {
  const hr = now().getHours();
  const hello = hr < 12 ? "Good morning" : (hr < 17 ? "Good afternoon" : "Good evening");
  const end = etD() || TODAY, start = toD(TERM_START);
  const termPct = Math.max(0, Math.min(1, diffD(TODAY, start) / Math.max(1, diffD(end, start))));
  const etLeft = Math.max(0, diffD(end, TODAY)), o2 = oppe2D(), o2Left = o2 ? diffD(o2, TODAY) : null;
  const [cg] = cgpa(), cr = creditsDone(), wk = weekHours(), streak = studyStreak();
  let chips = "";
  if (o2Left !== null && o2Left >= 0) chips += `<span class="hchip">OPPE 2 · ${o2Left}d</span>`;
  chips += `<span class="hchip">End Term · ${etLeft}d</span>`;
  const nxt = upcoming(1);
  if (nxt.length) chips += `<span class="hchip">Next: ${esc(nxt[0][0].event)} · ${daysTxt(nxt[0][1])}</span>`;
  const running = S.study_timer && S.study_timer.start_ts;
  let h = "";
  if (S.settings.fresh && !S.settings.hide_import_hint) h += `<div class="hint">${ic("up")}<div class="t"><b>Welcome!</b> <span class="muted">Add your name and past grades on the Degree page, or restore a backup there if you already have one.</span></div>
    <button class="btn pri sm" data-act="go" data-v="Degree" >Go to Degree</button><button class="x" data-act="hideHint">✕</button></div>`;
  h += `<div class="grid g-21"><div class="hero2"><div><div class="hero2-k">${WDL[wday(TODAY)]}, ${TODAY.getDate()} ${MONTH[TODAY.getMonth()]} · Term 2</div>
    <div class="hero2-t">${S.settings.name ? `${hello},<br>${esc(S.settings.name)}.` : `${hello}.`}</div><div>${chips}</div><div class="hero2-sprig">${SPRIG}</div></div>
    <div>${ringSvg(termPct, Math.floor(termPct * 100) + "%", "of term done")}</div></div>
    <div class="focusbox"><div class="focus2-h">Focus</div><div class="focus2-s">${running ? "Session running" : "Pick a subject and start a timer"}</div>${focusWidget("home", true)}</div></div>`;
  // stat strip
  const segs = Array.from({ length: 36 }, (_, i) => `<span class="seg${i < Math.floor(cr / 4) ? " on" : ""}"></span>`).join("");
  const ws = addD(TODAY, -wday(TODAY)), dgoal = Number(S.settings.daily_goal_hrs || 3), hToday = dayHours(TODAY_S);
  let dots = "", met = 0;
  for (let i = 0; i < 7; i++) {
    const d = addD(ws, i), hh = dayHours(iso(d)), f = hh / Math.max(dgoal, 0.1);
    if (f >= 1) met++;
    const lvl = hh <= 0 ? 0 : (f < 0.5 ? 1 : (f < 1 ? 2 : 3));
    dots += `<div class="heat"><span class="hd l${lvl}${diffD(d, TODAY) === 0 ? " today" : ""}" title="${fDM(d)}: ${r2(hh)} h"></span><small>${"MTWTFSS"[i]}</small></div>`;
  }
  h += `<div class="grid g3" style="margin-top:16px">
    <div class="tile2"><div class="kpi-l">CGPA</div><div class="big2">${cg ? cg.toFixed(2) : "—"}</div><div class="muted">${cg ? "Term 1 locked in" : "Add Term 1 grades on Degree"}</div></div>
    <div class="tile2"><div class="kpi-l">Credits · ${cr} of 142</div><div class="segs">${segs}</div><div class="muted">Each block is one 4-credit course</div></div>
    <div class="tile2"><div class="kpi-l">Today · ${r2(hToday).toFixed(1)} / ${dgoal} h goal</div><div class="heatrow">${dots}</div><div class="muted">Goal met ${met}/7 days · ${wk.toFixed(1)} h this week · ${streak}-day streak</div></div></div>`;
  h += sprintBlocks();
  // subjects
  const cur = current();
  h += `<div class="sec2">Subjects</div><div class="grid g4">`;
  for (const c of cur) {
    const el = eligibility(c), nd = needForTarget(c), tg = targetOf(c);
    const hasSc = ruleFor(c.id).fields.some(f => num(c[f]) !== null);
    const gt = hasSc ? predictedGrade(c) : "–";
    let need, bar;
    if (!hasSc) { const rd = readiness(c.id); need = `Readiness ${rd.pct.toFixed(0)}% · no scores yet`; bar = rd.pct; }
    else if (nd.need === null) { need = `${tg} out of reach`; bar = 100; }
    else if (nd.need === 0) { need = `${tg} secured`; bar = 0; }
    else { need = `${nd.need.toFixed(0)}% in End Term → ${tg}`; bar = nd.need; }
    const flag = el.et_ok === false ? `<div style="color:var(--bad);font-weight:700;font-size:0.8rem">Eligibility issue</div>` : "";
    h += `<div class="sub2" style="--c:${col(c.id)}" data-act="openCourse" data-v="${c.id}"><div class="sub2-top"><div class="sub2-ill">${illus(c.id)}</div><div class="sub2-g">${gt}</div></div>
      <div class="sub2-n">${esc(short(c.id))}</div>${flag}<div class="sub2-bar"><span style="width:${bar.toFixed(0)}%"></span></div><div class="sub2-need">${need}</div></div>`;
  }
  h += `</div>`;
  // today + timeline
  const plan = planFor(TODAY);
  const planH = Object.entries(plan).filter(([, v]) => v).map(([s, v]) => `<span class="hchip dark">${s}: ${esc(v)}</span>`).join("");
  const openT = S.tasks.map((t, i) => [i, t]).filter(p => !p[1].done).sort((a, b) => (a[1].due || "9999") < (b[1].due || "9999") ? -1 : 1).slice(0, 4);
  const notes = homeTodos().slice(0, 2);
  let today = `<div class="sec2" style="margin-top:0">Today</div>`;
  if (planH) today += `<div style="margin-bottom:8px">${planH}</div>`;
  today += openT.map(([i, t]) => taskRow(i, t, true)).join("");
  today += notes.map(([, m]) => `<div class="muted" style="margin-top:6px">• ${esc(m)}</div>`).join("");
  if (!planH && !openT.length && !notes.length) today += `<div class="empty">${FREE_SVG("#4f5f2a")}<div class="muted">Nothing due. A good time to revise or try a mock.</div></div>`;
  const evs = upcoming(5);
  let tl = "";
  if (evs.length) {
    const maxd = Math.max(...evs.map(e => e[1])) || 1;
    evs.forEach(([ev, d], k) => {
      tl += `<div class="tl-pt" style="left:${(4 + d / maxd * 90).toFixed(1)}%"><span class="tl-dot"></span><div class="tl-lab ${k % 2 ? "down" : "up"}"><b>${esc(ev.event)}</b><br><small>${fDM(toD(ev.date))} · ${daysTxt(d)}</small></div></div>`;
    });
  }
  h += `<div class="grid g-12" style="margin-top:16px"><div class="tile2">${today}</div>
    <div class="tile2"><div class="sec2" style="margin-top:0">On the horizon</div>${evs.length ? `<div class="tl"><div class="tl-line"></div>${tl}</div>` : `<div class="muted">Nothing scheduled.</div>`}</div></div>`;
  return h;
}
function headsUp() {
  const items = dueSoon(), eve = examEve();
  if ((!items.length && !eve) || sessionStorage.getItem("rem_hidden")) return "";
  let rows = items.slice(0, 3).map(([t, d]) => {
    const when = d < 0 ? "overdue" : daysTxt(d), bad = d <= 0;
    return `<div class="rt-i"><span class="t"><i class="rt-dot" style="background:var(--${bad ? "bad" : "warn"})"></i>${esc(t)}</span><span class="rt-w" style="background:var(--${bad ? "bad" : "warn"}-bg);color:var(--${bad ? "bad" : "warn"})">${when}</span></div>`;
  }).join("");
  if (items.length > 3) rows += `<div class="rt-i muted">+${items.length - 3} more on Planner</div>`;
  if (eve) {
    const [lbl, d] = eve, key = iso(d);
    const store = ((S.study_plan.eve || {})[key]) || {};
    rows += `<div class="rt-i" style="font-weight:800;border-top:1px solid var(--line)">${lbl} ${daysTxt(diffD(d, TODAY))}: checklist</div>` +
      EVE_ITEMS.map((it, k) => `<label class="rt-c"><input type="checkbox" data-chg="eve" data-d="${key}" data-k="${k}"${store[k] ? " checked" : ""}>${esc(it)}</label>`).join("");
  }
  return `<div class="rem-row"><div class="remtab"><div class="rt-h">${BELL_SVG("#7a8a45")} Heads up${items.length ? " · " + items.length : ""}</div>${rows}<button class="x" data-act="hideRem" title="Hide until you open the app again">✕</button></div></div>`;
}

// ═════════════ Courses ═════════════
function pageCourses() {
  const all = currentAll();
  if (!all.length) return `<div class="alert alert-info">No current-term courses found. Add them on the Degree page.</div>`;
  if (!all.find(c => c.id === U.crsSel)) U.crsSel = all[0].id;
  const c = all.find(x => x.id === U.crsSel), rule = ruleFor(c.id), MX = EXAM_MAX();
  const yn = v => v === null || v === undefined ? "" : (v ? "yes" : "no");
  const eo = v => opt("", "Not sure yet", v === "") + opt("yes", "Yes", v === "yes") + opt("no", "No", v === "no");
  let left = `<h2 style="margin:0 0 12px">${esc(c.name)}</h2>
    <div style="font-weight:700;margin-bottom:6px">Eligibility <span class="muted">(as shown on your student portal)</span></div>
    <div class="grid g2" style="margin-bottom:4px"><div><label class="f">Eligible for End Term?</label><select class="in" data-chg="crsElig" data-f="et_elig">${eo(yn(c.et_elig))}</select></div>
    ${c.id === "t2_py" ? `<div><label class="f">Eligible for OPPE 2?</label><select class="in" data-chg="crsElig" data-f="oppe2_elig">${eo(yn(c.oppe2_elig))}</select></div>` : "<div></div>"}</div>
    <div class="muted" style="margin-bottom:16px">See the Criteria page for the rules.</div>
    <div style="font-weight:700;margin-bottom:6px">Exams <span class="muted">(leave blank until results are out)</span></div>
    <div class="grid" style="grid-template-columns:repeat(${rule.fields.length + 1},1fr);margin-bottom:14px">`;
  for (const f of rule.fields) {
    const mx = MX[f] || 100;
    left += `<div><label class="f">${FIELD_LABEL[f]} /${mx}</label><input class="in" type="number" min="0" max="${mx}" step="0.5" placeholder="—" value="${num(c[f]) === null ? "" : num(c[f])}" data-chg="crsNum" data-f="${f}" data-max="${mx}"></div>`;
  }
  left += `<div><label class="f">Bonus (max ${rule.bonus_cap})</label><input class="in" type="number" min="0" max="${rule.bonus_cap}" step="0.5" value="${Math.min(rule.bonus_cap, num(c.bonus) || 0)}" data-chg="crsNum" data-f="bonus" data-max="${rule.bonus_cap}"></div></div>`;
  const fg = c.status === "Completed" ? c.grade : "";
  left += `<div class="grid g2"><div><label class="f">Target grade</label><select class="in" data-chg="crsTarget">${GRADE_CUTOFFS.map(([g]) => opt(g, g, g === targetOf(c))).join("")}</select></div>
    <div><label class="f">Final grade (once released)</label><select class="in" data-chg="crsFinal">${opt("", "Not out yet", !fg)}${Object.keys(GRADE_POINTS).map(g => opt(g, g, g === fg)).join("")}</select></div></div>
    <details class="exp"><summary>Score settings</summary><p class="muted">Your old tracker stored quiz and End Term scores out of 50. If the portal shows them out of 100, switch here.</p>
    <div class="seg-c">${[50, 100].map(m => `<button class="${Number(MX.q1) === m ? "on" : ""}" data-act="examMax" data-v="${m}">Out of ${m}</button>`).join("")}</div></details>`;
  const s = score(c, MX), el = eligibility(c), rd = readiness(c.id);
  let chips = eligChip("End Term eligible", el.et_ok);
  if (c.id === "t2_py") chips += eligChip("OPPE 1 eligible", el.oppe1_ok) + eligChip("OPPE 2 eligible", el.oppe2_ok);
  let right = `<div class="card"><div class="kpi-l">${s.final ? "Final score" : "Points banked so far (out of 100)"}</div>
    <div style="display:flex;align-items:baseline;gap:14px"><div class="kpi-v">${s.total.toFixed(1)}</div><div class="kpi-v" style="color:var(--p)">${s.final ? s.grade : ""}</div></div>
    <div class="muted">${rd.line}</div><div style="margin-top:8px">${chips}</div>${s.note ? `<div class="alert alert-warn">${s.note}</div>` : ""}
    <div class="muted" style="margin-top:10px;font-size:0.78rem">${FORMULA_TEXT[rule.kind]}</div></div>
    <h3 style="margin:18px 0 8px">What you need in the End Term</h3>`;
  const miss = s.missing.filter(f => f !== "et"), dflt = defaultAssume(c);
  U.assume[c.id] = U.assume[c.id] || {};
  const assume = {};
  if (miss.length) {
    right += `<div class="muted" style="margin-bottom:6px">These scores aren't in yet. Set what you expect:</div><div class="grid" style="grid-template-columns:repeat(${miss.length},1fr);margin-bottom:10px">`;
    for (const f of miss) {
      const v = U.assume[c.id][f] !== undefined ? U.assume[c.id][f] : Math.round(dflt[f] !== undefined ? dflt[f] : 60);
      assume[f] = v;
      right += `<div><label class="f">Expected ${FIELD_LABEL[f]} %: <b data-out="as_${f}">${v}</b></label><input type="range" min="0" max="100" value="${v}" data-inp="assumeOut" data-chg="assume" data-f="${f}"></div>`;
    }
    right += `</div>`;
  }
  const mxEt = MX.et || 100;
  const rows = neededEndTerm(c, MX, assume).map(r => {
    let v, k;
    if (r.need === null) { v = "not reachable"; k = "bad"; }
    else if (r.need === 0) { v = "secured ✓"; k = "ok"; }
    else { v = `${r.need.toFixed(1)}%  ·  ${(r.need / 100 * mxEt).toFixed(1)}/${mxEt}`; k = r.need > 80 ? "warn" : "muted"; }
    return `<div class="row" style="${r.grade === targetOf(c) ? "font-weight:800" : ""}"><div><b>${r.grade}</b> <span class="muted">≥ ${r.cutoff} · ${GRADE_MEANING[r.grade]}</span></div>${chip(v, k)}</div>`;
  }).join("");
  right += `<div class="card">${rows}</div><div class="muted" style="margin-top:8px">Notes and links for this subject are on the Notes page.</div>`;
  return pills("crsSel", c.id) + `<div class="grid g-32" style="gap:28px"><div>${left}</div><div>${right}</div></div>`;
}

// ═════════════ Tasks ═════════════
const subjOptions = (withNone, sel) => (withNone ? opt("", "None", !sel) : "") + currentAll().map(c => opt(c.id, short(c.id), c.id === sel)).join("");
const addTaskForm = () => `<form data-form="addTask"><div class="fr"><div><label class="f">Task</label><input class="in" name="title" placeholder="e.g. Revise Stats 2 week 7" required></div></div>
  <div class="fr grid g2"><div><label class="f">Subject</label><select class="in" name="course">${subjOptions(true)}</select></div>
  <div><label class="f">Due</label><input class="in" type="date" name="due" value="${iso(addD(TODAY, 1))}"></div></div>
  <button class="btn pri w" type="submit">Add task</button></form>`;
function pageTasks() {
  const open = S.tasks.map((t, i) => [i, t]).filter(p => !p[1].done).sort((a, b) => (a[1].due || "9999") < (b[1].due || "9999") ? -1 : 1);
  const done = S.tasks.map((t, i) => [i, t]).filter(p => p[1].done);
  let a = `<div class="sec2" style="margin-top:0">To do · ${open.length}</div>`;
  a += open.length ? `<div class="card">${open.map(([i, t]) => taskRow(i, t, false)).join("")}</div>`
    : `<div class="card empty">${FREE_SVG("#4f5f2a")}<div class="muted">Nothing pending. Add a task on the right.</div></div>`;
  if (done.length) a += `<details class="exp"><summary>Done · ${done.length}</summary>${done.map(([i, t]) => taskRow(i, t, false)).join("")}<button class="btn sm" style="margin-top:8px" data-act="clearDone">Clear done tasks</button></details>`;
  return `<div class="grid g-21" style="gap:28px"><div>${a}</div><div><div class="sec2" style="margin-top:0">New task</div><div class="card">${addTaskForm()}</div></div></div>`;
}

// ═════════════ Notes ═════════════
function pageNotes() {
  const all = currentAll();
  if (!all.length) return `<div class="alert alert-info">No current-term courses.</div>`;
  if (!all.find(c => c.id === U.notesSel)) U.notesSel = all[0].id;
  const sel = U.notesSel, txt = S.notes[sel] || "", edited = time12(S.notes[sel + "::edited"] || "");
  const mine = S.my_links[sel] || [];
  const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
  const links = mine.map((l, i) => {
    let dom = l.url; try { dom = new URL(l.url).hostname.replace(/^www\./, ""); } catch (e) { }
    return `<div style="display:flex;align-items:center;gap:6px"><a class="lnk" href="${esc(l.url)}" target="_blank" rel="noopener"><div class="lnk-b">${esc((l.title.trim()[0] || "•").toUpperCase())}</div>
      <div style="min-width:0"><div class="lnk-t">${esc(l.title)}</div><div class="lnk-d">${esc(dom)} ↗</div></div></a><button class="x" data-act="delLink" data-i="${i}" title="Remove link">✕</button></div>`;
  }).join("");
  return pills("notesSel", sel) + `<div class="grid g-32" style="gap:24px">
    <div class="note-card"><div class="nt-h"><div class="dot">${illus(sel)}</div><div><div class="nt-t">${esc(short(sel))} notes</div>
      <div class="muted" id="note_meta">${words} words · ${edited ? "last edited " + esc(edited) : "saves as you type"}</div></div></div>
      <textarea data-inp="note" placeholder="Write anything here: key ideas, formulas, doubts, what to revise before the End Term…">${esc(txt)}</textarea></div>
    <div class="card"><h4>Resources <span class="lib-n">${mine.length}</span></h4>
      ${mine.length ? links : `<div class="muted" style="padding:4px 2px 8px">Nothing saved yet. Add a lecture PDF, video or practice set below.</div>`}
      <form class="addbox" data-form="addLink"><div style="font-weight:700;margin-bottom:8px">＋ Add a resource link</div>
      <div class="fr"><div><label class="f">Title</label><input class="in" name="title" placeholder="e.g. Week 9 lecture PDF" required></div>
      <div><label class="f">Link</label><input class="in" name="url" placeholder="https://…" required></div></div>
      <button class="btn pri w" type="submit">Save link</button></form></div></div>`;
}
