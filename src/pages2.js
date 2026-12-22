// ═════════════ Planner ═════════════
function monthCal(y, m) {
  const evmap = {};
  for (const e of allEvents()) { const d = toD(e.date); if (d.getFullYear() === y && d.getMonth() === m) (evmap[d.getDate()] = evmap[d.getDate()] || []).push(e); }
  const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
  let cells = Array(wday(first)).fill(0).concat(Array.from({ length: days }, (_, i) => i + 1));
  while (cells.length % 7) cells.push(0);
  let body = "";
  for (let r = 0; r < cells.length; r += 7) {
    body += "<tr>" + cells.slice(r, r + 7).map(d => {
      if (!d) return "<td></td>";
      const evs = evmap[d] || [], isT = diffD(new Date(y, m, d), TODAY) === 0;
      return `<td><div class="d${isT ? " td" : ""}${evs.length ? " ev" : ""}" title="${esc(evs.map(e => e.event).join(" · "))}">${d}${evs.length ? "<i></i>" : ""}</div></td>`;
    }).join("") + "</tr>";
  }
  return `<div class="card"><h4>${MONTH[m]} ${y}</h4><table class="cal" style="width:100%;border-collapse:collapse"><tr>${"MTWTFSS".split("").map(n => `<th class="muted" style="font-size:0.75rem;padding:4px">${n}</th>`).join("")}</tr>${body}</table></div>`;
}
function pagePlanner() {
  const m1 = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1), m2 = new Date(TODAY.getFullYear(), TODAY.getMonth() + 1, 1);
  const up = upcoming(8).map(([e, d]) => `<div class="row"><div><b>${esc(e.event)}</b><div class="muted">${fADM(toD(e.date))} ${toD(e.date).getFullYear()}</div></div>${chip(daysTxt(d), d <= 3 ? "bad" : (d <= 10 ? "warn" : "muted"))}</div>`).join("") || `<div class="muted">Nothing upcoming.</div>`;
  let h = dayPlanner() + `<div class="grid g-211" style="margin-top:28px">${monthCal(m1.getFullYear(), m1.getMonth())}${monthCal(m2.getFullYear(), m2.getMonth())}<div class="card"><h4>Upcoming</h4>${up}</div></div>`;
  // reminders + term dates
  const mine = S.reminders.map((r, i) => [i, r]).filter(p => toD(p[1].date) >= addD(TODAY, -7)).sort((a, b) => a[1].date < b[1].date ? -1 : 1);
  const remList = mine.map(([i, r]) => `<div class="row"><div>${ic("bell")} <b>${esc(r.event)}</b> <span class="muted">· ${fDM(toD(r.date))}</span></div><button class="x" data-act="delRem" data-i="${i}">✕</button></div>`).join("");
  const types = ["exam", "oppe", "deadline", "activity"];
  const dates = S.timeline.map((e, i) => `<tr><td><input class="in" value="${esc(e.event)}" data-chg="tl" data-i="${i}" data-f="event"></td>
    <td><input class="in" type="date" value="${e.date}" data-chg="tl" data-i="${i}" data-f="date"></td>
    <td><select class="in" data-chg="tl" data-i="${i}" data-f="type">${types.map(t => opt(t, t, t === (e.type || "exam"))).join("")}</select></td>
    <td><button class="x" data-act="delTl" data-i="${i}">✕</button></td></tr>`).join("");
  h += `<div class="grid g2" style="margin-top:20px;gap:24px"><div><h3 style="margin:0 0 10px">Add a reminder</h3><div class="card">${remForm()}${remList ? `<div style="margin-top:10px">${remList}</div>` : ""}</div></div>
    <div><h3 style="margin:0 0 4px">Official term dates</h3><div class="muted" style="margin-bottom:8px">Edit if IITM changes a date. Changes save straight away.</div>
    <div class="card"><table class="t"><tr><th>Event</th><th>Date</th><th>Type</th><th></th></tr>${dates}</table>
    <button class="btn sm" style="margin-top:8px" data-act="addTl">${ic("plus")} Add date</button></div></div></div>`;
  h += `<div class="sec2">Study planner</div>` + planner();
  return h;
}
const remForm = () => `<form data-form="addRem"><div class="fr"><div><label class="f">What</label><input class="in" name="event" placeholder="e.g. Python W9 assignment due" required></div>
  <div><label class="f">When</label><input class="in" type="date" name="date" value="${iso(addD(TODAY, 3))}"></div></div><button class="btn pri w" type="submit">Add reminder</button></form>`;
function planner() {
  if (!U.ttMonth) U.ttMonth = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
  const m = U.ttMonth, last = new Date(m.getFullYear(), m.getMonth() + 1, 0);
  const weeks = []; let ws = addD(m, -wday(m));
  while (ws <= last) { weeks.push(ws); ws = addD(ws, 7); }
  let cur = weeks.find(w => TODAY >= w && TODAY <= addD(w, 6)) || weeks[0];
  if (U.ttWeek && weeks.find(w => iso(w) === U.ttWeek)) cur = toD(U.ttWeek);
  const days = Array.from({ length: 7 }, (_, i) => addD(cur, i));
  const optsL = ["", ...currentAll().map(c => short(c.id)), "Revision", "Mock test", "Break", "OPPE 2", "End Term"];
  let h = `<div style="display:grid;grid-template-columns:1fr 4fr 1fr;align-items:center;gap:10px;margin-bottom:12px">
    <button class="btn" data-act="ttMonth" data-v="-1">${ic("left")} Previous</button><div class="tt-m">${MONTH[m.getMonth()]} ${m.getFullYear()}</div>
    <button class="btn" data-act="ttMonth" data-v="1">Next ${ic("right")}</button></div>
    <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:12px"><div class="seg-c">${weeks.map(w => `<button class="${iso(w) === iso(cur) ? "on" : ""}" data-act="ttWeek" data-v="${iso(w)}">${fDM(w)} – ${fDM(addD(w, 6))}</button>`).join("")}</div>
    <div class="seg-c"><button class="${U.ttTab === "mine" ? "on" : ""}" data-act="ttTab" data-v="mine">My plan</button><button class="${U.ttTab === "sugg" ? "on" : ""}" data-act="ttTab" data-v="sugg">Suggested plan</button></div></div>`;
  const head = `<tr><th>Slot</th>${days.map(d => `<th${diffD(d, TODAY) === 0 ? ' style="color:var(--p)"' : ""}>${WD[wday(d)]} ${fDM(d)}</th>`).join("")}</tr>`;
  if (U.ttTab === "mine") {
    const body = SLOTS.map(sl => `<tr><td><b>${sl}</b></td>${days.map(d => {
      const v = planFor(d)[sl] || "";
      const list = optsL.includes(v) ? optsL : optsL.concat([v]);
      return `<td class="${diffD(d, TODAY) === 0 ? "today-c" : ""}"><select class="in" data-chg="plan" data-d="${iso(d)}" data-s="${sl}">${list.map(o => opt(o, o || "—", o === v)).join("")}</select></td>`;
    }).join("")}</tr>`).join("");
    h += `<div class="card tt-wrap"><table class="t tt">${head}${body}</table></div><div class="muted" style="margin-top:6px">Pick a subject for each part of the day. Changes save straight away, and today's plan shows on Home.</div>`;
  } else {
    const body = SLOTS.map(sl => `<tr><td><b>${sl}</b></td>${days.map(d => `<td class="${diffD(d, TODAY) === 0 ? "today-c" : ""}">${esc(suggestedPlan(d)[sl] || "")}</td>`).join("")}</tr>`).join("");
    h += `<div class="card tt-wrap"><table class="t tt">${head}${body}</table></div>
      <div class="muted" style="margin:8px 0">Until OPPE 2: balanced weeks with Python every evening in the last 7 days and a mock on weekends. After OPPE 2: rotate all four subjects (Python still counts for 40% in its End Term), mock tests on alternate evenings, and a light day before the End Term. Only a suggestion; nothing changes unless you copy it.</div>
      <button class="btn" data-act="copyPlan" data-v="${iso(cur)}">${ic("copy")} Copy this week into My plan</button>`;
  }
  return h;
}

// ═════════════ Study ═════════════
function pageStudy() {
  const all = currentAll(), day = S.study_log[TODAY_S] || {};
  const rows = [];
  for (let i = 13; i >= 0; i--) { const d = addD(TODAY, -i); rows.push({ label: fDM(d), parts: { ...(S.study_log[iso(d)] || {}) } }); }
  const any = rows.some(r => Object.values(r.parts).some(v => v > 0));
  const wk = weekHours(), goal = Number(S.settings.weekly_goal_hrs || 15);
  let a = `<h3 style="margin:0 0 10px">Study timer</h3><div class="card">${focusWidget("study", false)}</div>
    <details class="exp"><summary>Log hours by hand · ${fDM(TODAY)}</summary><div class="grid" style="grid-template-columns:repeat(${Math.max(1, all.length)},1fr);margin:10px 0">
    ${all.map(c => `<div><label class="f">${esc(short(c.id))}</label><input class="in" type="number" min="0" max="24" step="0.25" value="${Number(day[c.id] || 0)}" data-hours="${c.id}"></div>`).join("")}</div>
    <button class="btn pri" data-act="saveHours">Save hours</button></details>
    <h3 style="margin:20px 0 10px">Last 14 days</h3><div class="card">${any ? barChart(rows) + legend(all.map(c => c.id)) : `<div class="muted">No study logged in the last two weeks yet.</div>`}</div>
    <div class="grid g2" style="margin-top:14px"><div><label class="f">Daily study goal (hours)</label><input class="in" type="number" min="0.5" max="16" step="0.5" value="${Number(S.settings.daily_goal_hrs || 3)}" data-chg="goal" data-f="daily_goal_hrs"></div>
    <div><label class="f">Weekly study goal (hours)</label><input class="in" type="number" min="1" max="80" step="1" value="${goal}" data-chg="goal" data-f="weekly_goal_hrs"></div></div>
    <div class="prog-t">This week: ${wk.toFixed(1)} of ${goal} h · ${studyStreak()}-day streak</div><div class="bar"><span style="width:${Math.min(100, wk / Math.max(goal, 0.1) * 100)}%"></span></div>`;
  let b = "";
  const cls = S.study_plan.checklists || {}, custom = S.study_plan.custom_checklists || {};
  for (const [key, label, icn] of [["oppe2", "OPPE 2 checklist", "code"], ["endterm", "End Term checklist", "cap"]]) {
    const items = CHECKLIST_ITEMS[key].concat(custom[key] || []), store = cls[key] || {};
    const dn = items.filter(it => store[it]).length;
    b += `<h3 style="margin:0 0 10px">${ic(icn)} ${label} <span class="lib-n">${dn}/${items.length}</span></h3><div class="card" style="margin-bottom:18px">
      ${items.map(it => `<label class="task"><input type="checkbox" data-chg="ck" data-k="${key}" data-it="${esc(it)}"${store[it] ? " checked" : ""}><span class="t">${esc(it)}</span></label>`).join("")}
      <form data-form="addCk" data-k="${key}" style="display:flex;gap:8px;margin-top:8px"><input class="in" name="item" placeholder="Add your own item…" required><button class="btn" type="submit">Add</button></form></div>`;
  }
  let h = `<div class="grid g-32" style="gap:28px"><div>${a}</div><div>${b}</div></div>`;
  // revision tracker
  if (!all.find(c => c.id === U.revSel)) U.revSel = all.length ? all[0].id : null;
  if (U.revSel) {
    const sp = (S.study_plan.progress || {})[U.revSel] || {};
    let done = 0;
    const trs = Array.from({ length: 12 }, (_, k) => {
      const w = "W" + (k + 1), r = sp[w] || {};
      if (r.theory) done++;
      return `<tr><td><b>${w}</b></td><td><input type="checkbox" data-chg="rev" data-w="${w}" data-f="theory"${r.theory ? " checked" : ""}></td>
        <td><input class="in" type="number" min="0" step="1" style="max-width:90px" value="${Number(r.pyqs || 0)}" data-chg="rev" data-w="${w}" data-f="pyqs"></td>
        <td><input class="in" value="${esc(r.notes || "")}" placeholder="—" data-chg="rev" data-w="${w}" data-f="notes"></td></tr>`;
    }).join("");
    h += `<div class="sec2">Revision tracker (week by week)</div>${pills("revSel", U.revSel)}
      <div class="card"><table class="t"><tr><th style="width:60px">Week</th><th style="width:80px">Revised</th><th style="width:110px">PYQs done</th><th>Weak topics</th></tr>${trs}</table>
      <div class="prog-t">${esc(short(U.revSel))}: ${done}/12 weeks revised · saves as you go</div><div class="bar"><span style="width:${done / 12 * 100}%"></span></div></div>`;
  }
  h += mockLog();
  return h;
}
function mockLog() {
  const all = currentAll();
  let f = `<form class="card" data-form="addMock"><div class="fr grid g2"><div><label class="f">Subject</label><select class="in" name="course">${subjOptions(false)}</select></div>
    <div><label class="f">Type</label><select class="in" name="kind">${["Mock test", "PYQ paper", "Practice set"].map(k => opt(k, k)).join("")}</select></div></div>
    <div class="fr grid g2"><div><label class="f">Score %</label><input class="in" type="number" name="score" min="0" max="100" step="1" value="60"></div>
    <div><label class="f">Date</label><input class="in" type="date" name="date" value="${TODAY_S}"></div></div>
    <div class="fr"><div><label class="f">Note (optional)</label><input class="in" name="note" placeholder="e.g. lost marks on eigenvalues"></div></div>
    <button class="btn pri w" type="submit">Log score</button></form>`;
  let v;
  if (!S.mocks.length) v = `<div class="muted">Log your mock tests and past papers here to see if you're improving before the End Term.</div>`;
  else {
    let tiles = "";
    for (const c of all) {
      const rs = S.mocks.filter(m => m.course === c.id).sort((a, b) => a.date < b.date ? -1 : 1);
      if (!rs.length) continue;
      const last = Number(rs[rs.length - 1].score), prev = rs.length > 1 ? Number(rs[rs.length - 2].score) : null;
      const tr = prev === null ? "" : (last >= prev ? `<span style="color:var(--ok)">▲ ${(last - prev >= 0 ? "+" : "") + (last - prev).toFixed(0)}</span>` : `<span style="color:var(--bad)">▼ ${(last - prev).toFixed(0)}</span>`);
      tiles += `<div class="tile2" style="padding:12px 16px;border-top:4px solid ${col(c.id)}"><div class="muted" style="font-size:0.78rem;font-weight:700">${esc(short(c.id))}</div>
        <div style="font-size:1.5rem;font-weight:800">${last.toFixed(0)}% <small style="font-size:0.8rem">${tr}</small></div><div class="muted" style="font-size:0.75rem">${rs.length} logged · best ${Math.max(...rs.map(m => Number(m.score))).toFixed(0)}%</div></div>`;
    }
    const series = all.map(c => ({ cid: c.id, pts: S.mocks.filter(m => m.course === c.id).map(m => ({ date: m.date, score: Number(m.score) })) })).filter(s => s.pts.length);
    const recent = S.mocks.map((m, i) => [i, m]).sort((a, b) => a[1].date < b[1].date ? 1 : -1).slice(0, 6).map(([i, m]) =>
      `<div class="row"><div><span class="sdot" style="background:${col(m.course)}"></span><b>${esc(short(m.course))}</b> · ${esc(m.kind)} <span class="muted">· ${fDM(toD(m.date))}${m.note ? " · " + esc(m.note) : ""}</span></div><div>${chip(Number(m.score).toFixed(0) + "%")}<button class="x" data-act="delMock" data-i="${i}">✕</button></div></div>`).join("");
    v = `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:10px">${tiles}</div>
      <div class="card">${lineChart(series)}${legend(series.map(s => s.cid))}</div><div class="card" style="margin-top:10px">${recent}</div>`;
  }
  return `<div class="sec2">Mock tests &amp; PYQs</div><div class="grid g-23" style="gap:24px;align-items:start">${f}<div>${v}</div></div>`;
}

// ═════════════ CGPA ═════════════
function pageCgpa() {
  const cur = current(), MX = EXAM_MAX();
  const [cg, crDone] = cgpa();
  const pred = Object.fromEntries(cur.map(c => [c.id, predictedGrade(c)]));
  const [pcg] = cgpa(pred);
  let h = `<div class="grid g3"><div class="tile2"><div class="kpi-l">CGPA now</div><div class="big2">${cg ? cg.toFixed(2) : "—"}</div><div class="muted">${crDone} credits graded</div></div>
    <div class="tile2"><div class="kpi-l">Predicted after Term 2</div><div class="big2">${pcg ? pcg.toFixed(2) : "—"}</div><div class="muted">If your End Term matches your quiz average</div></div>
    <div class="tile2"><div class="kpi-l">Term 2 credits</div><div class="big2">${cur.reduce((a, c) => a + Number(c.credits), 0)}</div><div class="muted">${cur.length} courses in progress</div></div></div>`;
  if (U.cgTarget === null) U.cgTarget = Math.min(10, Math.round(((pcg || cg || 8) + 0.25) * 20) / 20);
  const tgt = U.cgTarget;
  h += `<div class="sec2">Reach a target CGPA</div><div class="card"><label class="f">Target CGPA after Term 2: <b data-out="cg">${tgt.toFixed(2)}</b></label>
    <input type="range" min="4" max="10" step="0.05" value="${tgt}" data-inp="cgOut" data-chg="cgTarget"></div>`;
  const rows = Object.fromEntries(cur.map(c => [c.id, Object.fromEntries(neededEndTerm(c, MX, defaultAssume(c)).map(r => [r.grade, r.need]))]));
  const order = GRADE_CUTOFFS.map(g => g[0]).reverse();
  const plan = {};
  for (const c of cur) { const reach = order.filter(g => rows[c.id][g] !== null); plan[c.id] = reach.length ? reach[0] : null; }
  let ok = cur.length > 0 && Object.values(plan).every(Boolean);
  while (ok && (cgpa(plan)[0] || 0) + 1e-9 < tgt) {
    let best = null;
    for (const c of cur) {
      const i = order.indexOf(plan[c.id]);
      if (i + 1 < order.length && rows[c.id][order[i + 1]] !== null) {
        const cost = rows[c.id][order[i + 1]];
        if (!best || cost < best[0]) best = [cost, c.id, order[i + 1]];
      }
    }
    if (!best) { ok = false; break; }
    plan[best[1]] = best[2];
  }
  if (!ok) h += `<div class="alert alert-bad">${tgt.toFixed(2)} isn't reachable this term with your current marks. Try a lower target.</div>`;
  else {
    const mx = MX.et || 100;
    const cards = cur.map(c => {
      const g = plan[c.id], need = rows[c.id][g], da = defaultAssume(c);
      const extra = c.id === "t2_py" && da.oppe2 !== undefined ? `<div class="muted" style="font-size:0.75rem">assumes OPPE 2 ≈ ${da.oppe2.toFixed(0)}%</div>` : "";
      return `<div class="tile2" style="border-top:5px solid ${col(c.id)}"><div class="kpi-l">${esc(short(c.id))}</div><div style="display:flex;align-items:baseline;gap:10px"><div class="big2">${g}</div><div class="muted">${GRADE_POINTS[g]} pts</div></div>
        <div style="font-weight:700">End Term ${need.toFixed(0)}% · ${(need * mx / 100).toFixed(1)}/${mx}</div>${extra}</div>`;
    }).join("");
    h += `<div class="muted" style="margin:12px 0 10px">The easiest set of grades that gets you to <b>${tgt.toFixed(2)}</b> (you'd land on ${cgpa(plan)[0].toFixed(2)}):</div>
      <div class="grid" style="grid-template-columns:repeat(${Math.max(1, cur.length)},1fr)">${cards}</div>`;
  }
  const opts = Object.keys(GRADE_POINTS);
  for (const c of cur) if (!U.sim[c.id]) U.sim[c.id] = opts.includes(pred[c.id]) ? pred[c.id] : "A";
  const [sc, scr] = cgpa(U.sim);
  const diff = sc && cg ? ` (${sc - cg >= 0 ? "+" : ""}${(sc - cg).toFixed(2)} from now)` : "";
  h += `<div class="sec2">What-if simulator</div><div class="muted" style="margin-bottom:8px">Pick the grade you think you'll get in each course.</div>
    <div class="grid" style="grid-template-columns:repeat(${Math.max(1, cur.length)},1fr);margin-bottom:14px">${cur.map(c => `<div><label class="f">${esc(short(c.id))}</label><select class="in" data-chg="sim" data-id="${c.id}">${opts.map(g => opt(g, g, g === U.sim[c.id])).join("")}</select></div>`).join("")}</div>
    <div class="tile2"><div class="kpi-l">CGPA with these grades</div><div class="big2">${sc ? sc.toFixed(2) : "—"}</div><div class="muted">over ${scr} credits${diff}</div></div>`;
  return h;
}

// ═════════════ Criteria ═════════════
function pageCriteria() {
  const cut = GRADE_CUTOFFS.map(([g, c]) => `<div class="row"><div><b>${g}</b> · ${GRADE_MEANING[g]}</div><div>${c}+ · ${GRADE_POINTS[g]} pts</div></div>`).join("");
  const pol = currentAll().map(x => { const r = ruleFor(x.id); return `<div class="row" style="display:block"><b>${esc(x.name)}</b><div class="muted" style="margin-top:4px">${FORMULA_TEXT[r.kind]}</div><div class="muted">Bonus up to ${r.bonus_cap} marks, added only once T is 40 or more.</div></div>`; }).join("");
  return `<div class="muted" style="margin:-8px 0 16px">From IITM's grading document (Jan 2026 edition). Rules can change each term, so check the latest grading document on your student portal.</div>
  <div class="grid g2" style="gap:24px"><div><div class="card" style="margin-bottom:16px"><h4>End Term eligibility</h4>
    <div class="row"><div><b>All four courses</b><div class="muted">Average of your best 5 of the first 7 weekly graded assignments must be at least 40/100. It only decides eligibility and is not part of your final score.</div></div></div>
    <div class="row"><div><b>Python: OPPE 1</b><div class="muted">Weeks 1–4 assignments each 40 or more.</div></div></div>
    <div class="row"><div><b>Python: OPPE 2</b><div class="muted">Weeks 5–8 assignments each 40 or more, and the assignment average above.</div></div></div>
    <div class="row"><div><b>Python: passing</b><div class="muted">You need at least 40 in one OPPE, otherwise the grade is U.</div></div></div></div>
    <div class="card"><h4>Grade bands</h4>${cut}<div class="row"><div><b>U</b> · Fail</div><div>below 40 · 0 pts</div></div></div></div>
  <div><div class="card"><h4>Grading policy</h4>${pol}<div class="muted" style="margin-top:8px;font-size:0.8rem">F = End Term %, Q1/Q2 = quiz %, OPPE = programming exam %. T is your total out of 100.</div></div></div></div>`;
}

// ═════════════ Degree ═════════════
function pageDegree() {
  const cr = creditsDone(), [cg] = cgpa();
  let lv = "", prev = 0;
  for (const l of LEVELS) {
    const got = Math.max(0, Math.min(cr, l.total) - prev), p = Math.round(got / l.credits * 100);
    lv += `<div style="margin:10px 0 14px"><div style="display:flex;justify-content:space-between"><b>${l.name}</b><span class="muted">${got}/${l.credits} credits</span></div>
      <div class="muted">${l.note}</div><div class="bar" style="margin-top:6px"><span style="width:${p}%"></span></div></div>`;
    prev = l.total;
  }
  const byName = Object.fromEntries(S.courses.map(c => [c.name.toLowerCase(), c]));
  const fl = FOUNDATION_COURSES.map(([nm, code]) => {
    const c = byName[nm.toLowerCase()];
    const st = c && c.status === "Completed" && !["", "U"].includes(c.grade) ? chip("Passed · " + c.grade, "ok") : (c ? chip("In progress", "warn") : chip("Not yet"));
    return `<div class="row"><div><b>${nm}</b> <span class="muted">${code}</span></div>${st}</div>`;
  }).join("");
  const terms = [...new Set(S.courses.map(c => c.term || ""))].sort();
  const tg = terms.map(t => { const g = termGpa(t); return `<div class="row"><b>${esc(t || "—")}</b><span>${g ? g.toFixed(2) : "—"}</span></div>`; }).join("");
  let h = `<div class="grid g-32" style="gap:24px"><div><h3 style="margin:0 0 10px">Progress to the BS degree</h3><div class="card" style="margin-bottom:16px">${lv}<div class="muted">${cr} of 142 credits done. All 8 Foundation courses must be passed before any Diploma course.</div></div>
    <div class="card"><h4>Foundation courses</h4>${fl}</div></div>
    <div><div class="card"><div class="kpi-l">CGPA</div><div class="big2">${cg ? cg.toFixed(2) : "—"}</div><div class="muted" style="margin:6px 0 2px">GPA by term</div>${tg}</div>
    <div class="muted" style="margin:8px 4px">Try grades and targets on the CGPA page.</div>
    <div class="card" style="margin-top:14px"><h4>Your name</h4><input class="in" value="${esc(S.settings.name || "")}" data-chg="name" placeholder="Shown in the Home greeting"></div></div></div>`;
  const lvls = ["Foundation", "Diploma", "BSc", "BS"], sts = ["In Progress", "Completed", "Planned"];
  const trs = S.courses.map((c, i) => `<tr><td><input class="in" value="${esc(c.name)}" data-chg="crow" data-i="${i}" data-f="name"></td>
    <td><input class="in" value="${esc(c.term || "")}" style="max-width:110px" data-chg="crow" data-i="${i}" data-f="term"></td>
    <td><select class="in" data-chg="crow" data-i="${i}" data-f="level">${lvls.map(l => opt(l, l, l === (c.level || "Foundation"))).join("")}</select></td>
    <td><input class="in" type="number" min="0" max="12" step="1" style="max-width:80px" value="${c.credits}" data-chg="crow" data-i="${i}" data-f="credits"></td>
    <td><select class="in" data-chg="crow" data-i="${i}" data-f="status">${sts.map(s => opt(s, s, s === c.status)).join("")}</select></td>
    <td><select class="in" data-chg="crow" data-i="${i}" data-f="grade">${opt("", "—", !c.grade)}${Object.keys(GRADE_POINTS).map(g => opt(g, g, g === c.grade)).join("")}</select></td>
    <td><button class="x" data-act="delCourse" data-i="${i}" title="Remove course">✕</button></td></tr>`).join("");
  h += `<div class="sec2">All courses</div><div class="muted" style="margin:-6px 0 10px">Fix past grades here, or add courses for future terms (e.g. Diploma). Marks for current courses are on the Courses page. Changes save straight away.</div>
    <div class="card tt-wrap"><table class="t"><tr><th>Course</th><th>Term</th><th>Level</th><th>Credits</th><th>Status</th><th>Grade</th><th></th></tr>${trs}</table>
    <button class="btn sm" style="margin-top:8px" data-act="addCourse">${ic("plus")} Add course</button></div>`;
  h += `<div class="sec2" id="backup">Your data</div><div class="grid g2" style="gap:24px">
    <div class="card"><h4>${ic("up")} Restore or import data</h4>
      <div class="muted" style="margin-bottom:10px">Pick a backup file downloaded from this page, or the <b>data</b> folder of the older Streamlit version of this tracker. Imported data replaces what's in this browser.</div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn pri" data-act="pickFolder">${ic("up")} Choose data folder</button><button class="btn" data-act="pickFiles">Choose files</button></div></div>
    <div class="card"><h4>${ic("down")} Backup</h4>
      <div class="muted" style="margin-bottom:10px">Everything is saved in this browser on this computer. Download a backup now and then, and before clearing your browser's history or data.</div>
      <button class="btn pri" data-act="backup">${ic("down")} Download backup</button></div></div>`;
  return h;
}
