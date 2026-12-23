// ═════════════ IITM Tracker · standalone HTML version ═════════════
// Everything runs in this one file. Data is saved in this browser (localStorage).
"use strict";
const STORE_KEY = "iitm_tracker_v2";

// ── Grading rules (IITM grading document, Jan 2026 edition) ──
const GRADE_POINTS = { S: 10, A: 9, B: 8, C: 7, D: 6, E: 4, U: 0 };
const GRADE_CUTOFFS = [["S", 90], ["A", 80], ["B", 70], ["C", 60], ["D", 50], ["E", 40]];
const GRADE_MEANING = { S: "Outstanding", A: "Excellent", B: "Very good", C: "Good", D: "Average", E: "Pass", U: "Fail" };
const PASS_MARK = 40, GAA_WEEKS = 7, GAA_BEST = 5, ELIG_MIN = 40;
const COURSE_RULES = {
  t2_m2: { kind: "quiz_et", bonus_cap: 6, fields: ["q1", "q2", "et"] },
  t2_s2: { kind: "quiz_et", bonus_cap: 5, fields: ["q1", "q2", "et"] },
  t2_e2: { kind: "quiz_et", bonus_cap: 2, fields: ["q1", "q2", "et"] },
  t2_py: { kind: "python", bonus_cap: 5, fields: ["q1", "et", "oppe1", "oppe2"] },
};
const DEFAULT_RULE = { kind: "quiz_et", bonus_cap: 5, fields: ["q1", "q2", "et"] };
const FIELD_LABEL = { q1: "Quiz 1", q2: "Quiz 2", et: "End Term", oppe1: "OPPE 1", oppe2: "OPPE 2" };
const FORMULA_TEXT = {
  quiz_et: "T = max(0.6·F + 0.3·max(Q1, Q2),  0.45·F + 0.25·Q1 + 0.3·Q2) + bonus",
  python: "T = 0.15·Q1 + 0.4·F + 0.25·max(OPPE1, OPPE2) + 0.2·min(OPPE1, OPPE2) + bonus",
};
const ruleFor = id => COURSE_RULES[id] || DEFAULT_RULE;
const num = x => (x === null || x === undefined || x === "" || isNaN(Number(x))) ? null : Number(x);
const r2 = x => Math.round(x * 100) / 100;

function gradeFor(t) {
  if (t === null) return "?";
  for (const [g, c] of GRADE_CUTOFFS) if (t >= c) return g;
  return "U";
}
function gaa(asg) {
  const got = (asg || []).slice(0, GAA_WEEKS).map(num).filter(v => v !== null);
  if (!got.length) return null;
  const best = got.sort((a, b) => b - a).slice(0, GAA_BEST);
  while (best.length < GAA_BEST) best.push(0);
  return r2(best.reduce((a, b) => a + b, 0) / GAA_BEST);
}
function gaaNeeded(asg) {
  const vals = (asg || []).slice(0, GAA_WEEKS).map(num);
  while (vals.length < GAA_WEEKS) vals.push(null);
  const got = vals.filter(v => v !== null), left = vals.filter(v => v === null).length;
  if (!left) return null;
  for (let x = 0; x <= 100; x++) {
    const pool = got.concat(Array(left).fill(x)).sort((a, b) => b - a).slice(0, GAA_BEST);
    if (pool.reduce((a, b) => a + b, 0) / GAA_BEST >= ELIG_MIN) return x;
  }
  return 101;
}
function pct(c, f, mx) {
  const v = num(c[f]);
  if (v === null) return null;
  const m = mx[f] || 100;
  return Math.max(0, Math.min(100, v / m * 100));
}
function rawTotal(kind, p) {
  const z = k => (p[k] === null || p[k] === undefined) ? 0 : p[k];
  if (kind === "python") {
    const o1 = z("oppe1"), o2 = z("oppe2");
    return 0.15 * z("q1") + 0.4 * z("et") + 0.25 * Math.max(o1, o2) + 0.2 * Math.min(o1, o2);
  }
  const q1 = z("q1"), q2 = z("q2"), f = z("et");
  return Math.max(0.6 * f + 0.3 * Math.max(q1, q2), 0.45 * f + 0.25 * q1 + 0.3 * q2);
}
function applyBonus(t, b) { if (t >= PASS_MARK) t += b; return r2(Math.min(100, t)); }

function eligibility(c) {
  const rule = ruleFor(c.id || "");
  const asg = (c.assignments || []).slice();
  while (asg.length < 12) asg.push(null);
  const manual = num(c.gaa_avg);
  let gaaOk, out;
  if (manual !== null) {
    gaaOk = manual >= ELIG_MIN;
    out = { gaa: manual, gaa_ok: gaaOk, gaa_needed: null };
  } else {
    const g = gaa(asg);
    const filled = asg.slice(0, GAA_WEEKS).filter(x => num(x) !== null).length;
    gaaOk = (g !== null && g >= ELIG_MIN) ? true : (filled >= GAA_WEEKS ? false : null);
    out = { gaa: g, gaa_ok: gaaOk, gaa_needed: gaaNeeded(asg) };
  }
  let et;
  if (rule.kind === "python") {
    const each40 = (a, b) => {
      const vals = asg.slice(a, b).map(num);
      if (vals.some(v => v !== null && v < ELIG_MIN)) return false;
      if (vals.every(v => v !== null)) return true;
      return null;
    };
    let o1 = each40(0, 4);
    const o2a = each40(4, 8);
    let o2 = (o2a === false || gaaOk === false) ? false : ((o2a && gaaOk) ? true : null);
    if (c.oppe1_elig !== null && c.oppe1_elig !== undefined) o1 = !!c.oppe1_elig;
    if (c.oppe2_elig !== null && c.oppe2_elig !== undefined) o2 = !!c.oppe2_elig;
    if (num(c.oppe1) !== null) o1 = true;
    out.oppe1_ok = o1; out.oppe2_ok = o2;
    const anyO = (o1 || o2) ? true : ((o1 === false && o2 === false) ? false : null);
    et = (gaaOk === false || anyO === false) ? false : ((gaaOk && anyO) ? true : null);
  } else {
    const quiz = ["q1", "q2"].some(f => num(c[f]) !== null);
    et = gaaOk === false ? false : ((gaaOk && quiz) ? true : null);
  }
  if (c.et_elig !== null && c.et_elig !== undefined) et = !!c.et_elig;
  out.et_ok = et;
  return out;
}

function score(c, mx, assume) {
  const rule = ruleFor(c.id || ""), kind = rule.kind, p = {};
  for (const f of rule.fields) p[f] = pct(c, f, mx);
  if (assume) for (const k in assume) if ((p[k] === null || p[k] === undefined) && assume[k] !== null && assume[k] !== undefined && k in p) p[k] = Number(assume[k]);
  const bonus = Math.min(rule.bonus_cap, Math.max(0, num(c.bonus) || 0));
  const t = applyBonus(rawTotal(kind, p), bonus);
  const missing = Object.keys(p).filter(f => p[f] === null);
  const final = !missing.length;
  let g = gradeFor(t), note = "";
  if (kind === "python") {
    const o = [p.oppe1, p.oppe2].filter(v => v !== null && v !== undefined);
    if (final && (!o.length || Math.max(...o) < 40)) { g = "U"; note = "Needs at least 40 in one OPPE"; }
    else if (!o.length && !missing.includes("oppe2")) note = "Needs at least 40 in one OPPE";
  }
  return { total: t, grade: g, final, missing, pct: p, bonus, note };
}

function neededEndTerm(c, mx, assume) {
  const base = { ...c, et: null };
  return GRADE_CUTOFFS.map(([g, cut]) => {
    let need = null;
    for (let f10 = 0; f10 <= 1000; f10++) {
      const f = f10 / 10;
      const s = score(base, mx, { ...(assume || {}), et: f });
      if (s.total >= cut && s.grade !== "U") { need = f; break; }
    }
    return { grade: g, cutoff: cut, need };
  });
}

// ── Programme data ──
const CURRENT_TERM = "Term 2";
const SHORT = { t2_m2: "Maths 2", t2_s2: "Stats 2", t2_py: "Python", t2_e2: "English 2" };
const COURSE_COL = { t2_m2: "#4f5f2a", t2_s2: "#8f9f52", t2_py: "#c08a3e", t2_e2: "#6f8a7e" };
const LEVELS = [
  { name: "Foundation", credits: 32, total: 32, note: "8 courses · Foundation Certificate" },
  { name: "Diploma (Programming + Data Science)", credits: 54, total: 86, note: "2 × 27 credits · two Diplomas" },
  { name: "BSc Degree", credits: 28, total: 114, note: "BSc in Programming & Data Science" },
  { name: "BS Degree", credits: 28, total: 142, note: "BS in Data Science & Applications" },
];
const FOUNDATION_COURSES = [
  ["Mathematics for Data Science 1", "BSMA1001"], ["Statistics for Data Science 1", "BSMA1002"],
  ["Computational Thinking", "BSCS1001"], ["English 1", "BSHS1001"],
  ["Mathematics for Data Science 2", "BSMA1003"], ["Statistics for Data Science 2", "BSMA1004"],
  ["Programming in Python", "BSCS1002"], ["English 2", "BSHS1002"],
];
const DEFAULT_TIMELINE = [
  { event: "Quiz 1 — All Courses", date: "2026-11-15", type: "exam" },
  { event: "OPPE 1 — Python", date: "2026-11-22", type: "oppe" },
  { event: "Quiz 2", date: "2026-12-05", type: "exam" },
  { event: "OPPE 2 — Python", date: "2027-01-03", type: "oppe" },
  { event: "End Term Exam", date: "2027-01-10", type: "exam" },
];
const TERM_START = "2026-09-01";
const DEFAULT_SETTINGS = { exam_max: { q1: 50, q2: 50, et: 50, oppe1: 100, oppe2: 100 }, weekly_goal_hrs: 15, daily_goal_hrs: 3, name: "" };
const CHECKLIST_ITEMS = {
  oppe2: ["Re-solve all OPPE 1 questions without help", "Practise full programs with no IDE autocomplete",
    "Time yourself: one problem in ≤ 30 min", "Revise file handling, dicts, OOP & exceptions",
    "Do 2 past OPPE papers end to end", "Download OPPE 2 hall ticket & check slot"],
  endterm: ["Maths 2: revise W1–W12 + formula sheet", "Stats 2: revise W1–W12 + formula sheet",
    "Python: theory & tricky output questions", "English 2: grammar & comprehension PYQs",
    "Solve 2 full End Term mock papers", "Download End Term hall ticket & verify centre"],
};
const EVE_ITEMS = ["Hall ticket downloaded and checked", "Photo ID ready", "Exam centre and reporting time confirmed",
  "Pens, pencil and water bottle packed", "Formula sheet revised one last time", "Alarm set, sleep early"];
const DEFAULT_COURSES = [
  { id: "t1_m1", name: "Mathematics for Data Science 1", term: "Term 1", credits: 4, status: "Completed", grade: "" },
  { id: "t1_s1", name: "Statistics for Data Science 1", term: "Term 1", credits: 4, status: "Completed", grade: "" },
  { id: "t1_ct", name: "Computational Thinking", term: "Term 1", credits: 4, status: "Completed", grade: "" },
  { id: "t1_e1", name: "English 1", term: "Term 1", credits: 4, status: "Completed", grade: "" },
  ...[["t2_m2", "Mathematics for Data Science 2"], ["t2_s2", "Statistics for Data Science 2"],
    ["t2_py", "Programming in Python"], ["t2_e2", "English 2"]].map(([id, name]) => ({
    id, name, term: "Term 2", credits: 4, status: "In Progress", grade: "",
    assignments: Array(12).fill(null), q1: null, q2: null, et: null, oppe1: null, oppe2: null, bonus: 0,
  })),
];

// ── Dates ──
const pad = n => String(n).padStart(2, "0");
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTH = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const WDL = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toD = s => { const [y, m, d] = String(s).slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const diffD = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
const wday = d => (d.getDay() + 6) % 7;
const fDM = d => `${pad(d.getDate())} ${MON[d.getMonth()]}`;
const fADM = d => `${WD[wday(d)]}, ${fDM(d)}`;
const daysTxt = n => n === 0 ? "today" : (n === 1 ? "tomorrow" : `in ${n} days`);
// "23 Dec, 16:05" → "23 Dec, 4:05 PM"
const time12 = s => String(s).replace(/(\d{2}):(\d{2})$/, (_, h, m) => `${h % 12 || 12}:${m} ${h < 12 ? "AM" : "PM"}`);
const now = () => new Date();
let TODAY = toD(iso(now()));
let TODAY_S = iso(TODAY);

// ── State ──
let S;
function defaults() {
  return {
    courses: JSON.parse(JSON.stringify(DEFAULT_COURSES)), reminders: [], notes: {}, study_log: {}, study_timer: {},
    study_plan: { progress: {}, checklists: {} }, settings: { ...JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), cleared_asg_et: true },
    timeline: JSON.parse(JSON.stringify(DEFAULT_TIMELINE)), tasks: [], my_links: {}, timetable: {}, mocks: [],
  };
}
function migrateCourse(c) {
  c = { ...c };
  if (c.credits === undefined) c.credits = 4;
  c.status = c.status || "In Progress";
  if (c.grade === undefined || c.grade === null) c.grade = "";
  c.level = c.level || "Foundation";
  if (c.status === "In Progress") {
    const a = (c.assignments || []).concat(Array(12).fill(null)).slice(0, 12);
    c.assignments = a;
    for (const f of ["q1", "q2", "et", "oppe1", "oppe2"]) if (c[f] === undefined) c[f] = null;
    if (c.bonus === undefined) c.bonus = 0;
  }
  return c;
}
function normalise(d) {
  const base = defaults();
  const out = { ...base, ...d };
  for (const k of Object.keys(base)) if (out[k] === null || out[k] === undefined) out[k] = base[k];
  if (!Array.isArray(out.courses) || !out.courses.length) out.courses = base.courses;
  out.courses = out.courses.map(migrateCourse);
  const s = { ...JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), ...(d.settings || {}) };
  s.exam_max = { ...DEFAULT_SETTINGS.exam_max, ...((d.settings || {}).exam_max || {}) };
  out.settings = s;
  if (!Array.isArray(out.timeline) || !out.timeline.length) out.timeline = base.timeline;
  out.study_plan = { progress: {}, checklists: {}, ...(out.study_plan || {}) };
  if (!out.settings.cleared_asg_et) {
    // Same one-time clean-up as the Streamlit v2: weekly assignment scores and End Term marks start empty.
    for (const c of out.courses) if (c.status === "In Progress") { c.assignments = Array(12).fill(null); c.gaa_avg = null; c.et = null; }
    out.settings.cleared_asg_et = true;
  }
  return out;
}
function load() {
  try { const raw = localStorage.getItem(STORE_KEY); S = normalise(raw ? JSON.parse(raw) : {}); if (!raw) S.settings.fresh = true; }
  catch (e) { S = normalise({}); }
}
function save() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }
  catch (e) { toast("Couldn't save: browser storage is full or blocked"); }
}

// ── Derived helpers ──
const EXAM_MAX = () => S.settings.exam_max;
const currentAll = () => S.courses.filter(c => c.term === CURRENT_TERM);
const current = () => currentAll().filter(c => c.status !== "Completed");
const short = id => SHORT[id] || (S.courses.find(c => c.id === id) || {}).name || id;
const col = id => COURSE_COL[id] || "#4f5f2a";
function eventDate(kw) { const e = S.timeline.find(e => e.event.toLowerCase().includes(kw.toLowerCase())); return e ? toD(e.date) : null; }
const oppe2D = () => eventDate("OPPE 2");
const etD = () => eventDate("End Term");
const allEvents = () => S.timeline.concat(S.reminders.map(r => ({ ...r, type: "custom" })));
function upcoming(n = 5) {
  return allEvents().map(e => [e, diffD(toD(e.date), TODAY)]).filter(p => p[1] >= 0).sort((a, b) => a[1] - b[1]).slice(0, n);
}
function cgpa(extra) {
  let pts = 0, cr = 0;
  for (const c of S.courses) {
    const g = (extra && extra[c.id]) || (c.status === "Completed" ? c.grade : null);
    if (g in GRADE_POINTS && g !== "U") { pts += c.credits * GRADE_POINTS[g]; cr += c.credits; }
  }
  return [cr ? r2(pts / cr) : null, cr];
}
function termGpa(term) {
  let pts = 0, cr = 0;
  for (const c of S.courses) if (c.term === term && c.status === "Completed" && c.grade in GRADE_POINTS && c.grade !== "U") { pts += c.credits * GRADE_POINTS[c.grade]; cr += c.credits; }
  return cr ? r2(pts / cr) : null;
}
const creditsDone = () => S.courses.filter(c => c.status === "Completed" && !["", "U", null].includes(c.grade)).reduce((a, c) => a + Number(c.credits || 0), 0);
const dayHours = s => Object.values(S.study_log[s] || {}).reduce((a, b) => a + Number(b || 0), 0);
function studyStreak() {
  let d = dayHours(TODAY_S) > 0 ? TODAY : addD(TODAY, -1), s = 0;
  while (dayHours(iso(d)) > 0) { s++; d = addD(d, -1); }
  return s;
}
function weekHours() {
  const st = addD(TODAY, -wday(TODAY));
  let t = 0; for (let i = 0; i < 7; i++) t += dayHours(iso(addD(st, i)));
  return r2(t);
}
function defaultAssume(c) {
  const p = score(c, EXAM_MAX()).pct, a = {};
  if ("q2" in p && p.q2 === null) a.q2 = p.q1 !== null && p.q1 !== undefined ? p.q1 : 60;
  if ("oppe2" in p && p.oppe2 === null) a.oppe2 = p.oppe1 !== null ? p.oppe1 : 60;
  if ("oppe1" in p && p.oppe1 === null) a.oppe1 = 0;
  if ("q1" in p && p.q1 === null) a.q1 = 60;
  return a;
}
const targetOf = c => c.target || "A";
function needForTarget(c) { return neededEndTerm(c, EXAM_MAX(), defaultAssume(c)).find(r => r.grade === targetOf(c)); }
function predictedGrade(c) {
  const s = score(c, EXAM_MAX());
  if (s.final) return s.grade;
  const a = defaultAssume(c);
  const qs = ["q1", "q2"].map(k => s.pct[k]).filter(v => v !== null && v !== undefined);
  if (a.et === undefined) a.et = qs.length ? qs.reduce((x, y) => x + y, 0) / qs.length : 60;
  return score(c, EXAM_MAX(), a).grade;
}
function readiness(cid) {
  const prog = (S.study_plan.progress || {})[cid] || {};
  let revised = 0; for (let w = 1; w <= 12; w++) if ((prog["W" + w] || {}).theory) revised++;
  const rev = revised / 12 * 100;
  const ms = S.mocks.filter(m => m.course === cid).sort((a, b) => a.date < b.date ? -1 : 1).slice(-3);
  const mock = ms.length ? ms.reduce((a, m) => a + Number(m.score), 0) / ms.length : null;
  const p = mock === null ? rev : 0.5 * rev + 0.5 * mock;
  return { pct: p, revised, mock, line: `Readiness <b>${p.toFixed(0)}%</b> · ${revised}/12 weeks revised` + (mock !== null ? ` · mocks avg ${mock.toFixed(0)}%` : " · no mocks logged yet") };
}
function planFor(d) { return S.timetable[iso(d)] || S.timetable[WD[wday(d)]] || {}; }
const SLOTS = ["Morning", "Afternoon", "Evening", "Night"];
function suggestedPlan(d) {
  const M = "Maths 2", St = "Stats 2", P = "Python", E = "English 2", R = "Revision", X = "Mock test", B = "Break";
  const z = a => Object.fromEntries(SLOTS.map((s, i) => [s, a[i]]));
  const wd = wday(d), et = etD(), o2 = oppe2D();
  if (et && d > et) return z([B, B, B, B]);
  if (et && diffD(d, et) === 0) return z([R, "End Term", "End Term", B]);
  if (o2 && diffD(d, o2) === 0) return z([P, "OPPE 2", B, St]);
  if (et && o2 && d > o2 && d < et) {
    if (diffD(et, d) === 1) return z([R, R, B, B]);
    const i = diffD(d, o2);
    return z([[M, St, M, St, E, M][i % 6], [P, E, P, M, St, P][i % 6], i % 2 ? X : R, R]);
  }
  const left = o2 ? diffD(o2, d) : 99;
  if (left === 1) return z([P, X, P, B]);
  if (left <= 7) return z([[M, St][wd % 2], [0, 2, 4].includes(wd) ? E : [St, M][wd % 2], wd >= 5 ? X : P, R]);
  return z([[M, St, M, St, M, X, R][wd], [P, E, P, E, P, M, St][wd], [St, M, P, St, M, P, B][wd], [R, R, R, R, R, B, B][wd]]);
}
function homeTodos() {
  const todo = [], missing = {};
  const evd = { q1: eventDate("Quiz 1"), q2: eventDate("Quiz 2"), oppe1: eventDate("OPPE 1"), oppe2: oppe2D(), et: etD() };
  for (const c of current()) {
    const el = eligibility(c), nm = short(c.id);
    if (el.et_ok === false) todo.push(["bad", `${nm}: not eligible for the End Term. Check Courses.`]);
    if (c.id === "t2_py" && el.oppe2_ok === false) todo.push(["bad", "Python: not eligible for OPPE 2. See Criteria."]);
    for (const f of ruleFor(c.id).fields) if (evd[f] && evd[f] < TODAY && num(c[f]) === null) (missing[FIELD_LABEL[f]] = missing[FIELD_LABEL[f]] || []).push(nm);
  }
  for (const [ex, names] of Object.entries(missing)) todo.push(["info", `Add ${ex} scores: ${names.join(", ")}`]);
  return todo;
}
function dueSoon() {
  const items = [];
  for (const r of S.reminders) { const d = diffD(toD(r.date), TODAY); if (d >= -1 && d <= 2) items.push([r.event, d]); }
  for (const t of S.tasks) if (!t.done && t.due) { const d = diffD(toD(t.due), TODAY); if (d <= 1) items.push([t.title, d]); }
  for (const e of S.timeline) { const d = diffD(toD(e.date), TODAY); if (d >= 0 && d <= 3) items.push([e.event, d]); }
  return items.sort((a, b) => a[1] - b[1]);
}
function examEve() {
  for (const [l, d] of [["OPPE 2", oppe2D()], ["End Term", etD()]]) if (d) { const n = diffD(d, TODAY); if (n >= 0 && n <= 1) return [l, d]; }
  return null;
}
