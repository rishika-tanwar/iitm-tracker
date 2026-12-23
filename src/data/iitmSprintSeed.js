// Exam sprint plan, 23 Dec 2026 (5:30 PM) to 10 Jan 2027, kept in this browser under its own key.
export const IITM_SPRINT_STORAGE_KEY = "iitm_tracker_sprint_v3";

const TIMES = {
  morning: "Morning (8:30 AM – 11:30 AM)",
  afternoon: "Afternoon (1:30 PM – 4:30 PM)",
  evening: "Evening (5:30 PM – 8:00 PM)",
  night: "Night (9:30 PM – 11:15 PM)",
};
// verify: weeks whose topics still need checking against the portal syllabus.
// host: which missed topics this lighter slot can take in, "any" or only the "same" subject.
// repeats: an open-ended review slot, so there is nothing to carry over if it's missed.
const slot = (time, title, topic, { verify = "", host = "", repeats = false } = {}) =>
  ({ time: TIMES[time] ? time : "", label: TIMES[time] || time, title, topic, verify, host, movable: !!TIMES[time] && !repeats });
const errorRedo = () => slot("night", "Error log + cross-check", "Redo wrong questions + 30-min weak-topic drill", { host: "any", repeats: true });
// free: empty times that can take in a missed topic.
const day = (date, title, slots, { exam = "", note = "", free = [] } = {}) => ({ date, title, slots, exam, note, free, done: false });

const taper = (date, evening, options) => day(date, "OPPE 2 taper + End Term hold", [
  slot("morning", "Maths 2 PYQs", "90–120 min today, shared with Stats 2", options && { host: "same" }),
  slot("afternoon", "Stats 2 PYQs", "90–120 min today, shared with Maths 2", options && { host: "same" }),
  evening,
], options);
const alternatePyqs = (date) => day(date, "Alternate full timed PYQs", [
  slot("morning", "Maths 2 · full timed PYQ", "On paper, then error log"),
  slot("afternoon", "Stats 2 · full timed PYQ", "On paper, then formula card"),
  slot("night", "Repeat mistakes", "Past errors & test-selection rules", { host: "any", repeats: true }),
], { free: ["evening"] });

export const iitmSprintSeed = {
  version: 3,
  targetCgpaBand: "8.5+",
  examWindow: {
    oppe2Date: "2027-01-03",
    endTermDate: "2027-01-10",
  },
  plannerOpen: true,
  dailyBlocks: [
    { id: "morning", label: TIMES.morning, course: "Maths 2", focus: "20-min clip → paper PYQs/GAs → error log" },
    { id: "afternoon", label: TIMES.afternoon, course: "Stats 2", focus: "20-min clip → distributions/tests/MCQs → formula card" },
    { id: "evening", label: TIMES.evening, course: "Python", focus: "Pre-Jan 3: 2 timed no-AI drills/mocks. Post-Jan 3: W11, W12 check & output tracing" },
    { id: "night", label: TIMES.night, course: "Error log + cross-check", focus: "Redo wrong questions + 30-min weak-topic drill" },
  ],
  timelines: [
    { id: "m1", range: "2026-12-23..2026-12-25", title: "W1–W6 Foundations + Python W1–W8", done: false },
    { id: "m2", range: "2026-12-26..2026-12-28", title: "W7–W10 Core + Python W9–W10 & OPPE Drills", done: false },
    { id: "m3", range: "2026-12-29..2027-01-02", title: "W11–W12 + OPPE 2 Mocks & Taper", done: false },
    { id: "m4", range: "2027-01-03", title: "Python OPPE 2 Exam", done: false },
    { id: "m5", range: "2027-01-04..2027-01-09", title: "Weak Drills + Full End Term PYQs", done: false },
    { id: "m6", range: "2027-01-10", title: "End Term Examinations", done: false },
  ],
  checklist: [
    { id: "1", course: "Maths 2", label: "Clear W1–W4 matrices, Gaussian elimination & vector spaces", checked: false },
    { id: "2", course: "Maths 2", label: "Clear W5–W8 linear maps, orthogonality & Gram-Schmidt", checked: false },
    { id: "3", course: "Maths 2", label: "Clear W9–W12 gradients, Hessian & local extrema", checked: false },
    { id: "4", course: "Stats 2", label: "Clear W1–W4 joint PMFs, expectation & CDF/PDF", checked: false },
    { id: "5", course: "Stats 2", label: "Clear W5–W8 joint densities, MGFs & CLT", checked: false },
    { id: "6", course: "Stats 2", label: "Clear W9–W12 estimation, Bayesian & hypothesis tests", checked: false },
    { id: "7", course: "Python OPPE 2", label: "Clear W1–W10 topics", checked: false },
    { id: "8", course: "Python OPPE 2", label: "Finish the timed no-AI mocks before Jan 3", checked: false },
    { id: "9", course: "End Term", label: "Cover Python W11 & check W12 on the portal", checked: false },
    { id: "10", course: "End Term", label: "Finish full timed Maths 2 & Stats 2 PYQs", checked: false },
    { id: "11", course: "End Term", label: "Rewrite the 2-page formula sheet", checked: false },
  ],
  days: [
    day("2026-12-23", "5:30 PM start", [
      slot("evening", "Python · W1–W3 drills", "Strings, slicing, conditionals, loops"),
      slot("night", "Maths 2 · W1–W2", "Vectors, matrices, determinants, Gaussian elimination"),
    ], { note: "Stats 2 W1–W2 moved to the warmup on Thursday afternoon, 24 Dec." }),
    day("2026-12-24", "W3–W4", [
      slot("morning", "Maths 2 · W3–W4", "Vector spaces, independence, basis, rank/dimension"),
      slot("afternoon", "Stats 2 · W1–W2 warmup + W3–W4", "Joint PMFs & independence, then expectation, covariance, CDF/PDF"),
      slot("evening", "Python · W4–W5", "Lists/sets/tuples, comprehensions, dicts, lambda/zip/map/filter"),
      errorRedo(),
    ]),
    day("2026-12-25", "W5–W6", [
      slot("morning", "Maths 2 · W5–W6", "Null space/nullity, linear maps, ordered bases, kernel/image"),
      slot("afternoon", "Stats 2 · W5–W6", "Continuous functions/expectations, jointly continuous RVs, conditional density"),
      slot("evening", "Python · W6–W7 patch + W8", "File handling, Caesar cipher, error handling", { verify: "W6–W7" }),
      errorRedo(),
    ]),
    day("2026-12-26", "W7–W8", [
      slot("morning", "Maths 2 · W7–W8", "Similarity, inner products, orthogonality, projections, Gram-Schmidt"),
      slot("afternoon", "Stats 2 · W7–W8", "i.i.d. samples, sums of RVs, MGFs, CLT"),
      slot("evening", "Python · W9", "Recursion, recursive sorting, binary search"),
      slot("night", "PYQ sweep", "W1–W8 questions", { host: "any" }),
    ]),
    day("2026-12-27", "W9", [
      slot("morning", "Maths 2 · W9", "Multivariable limits/continuity, partial/directional derivatives, gradient"),
      slot("afternoon", "Stats 2 · W9", "Parameter estimation, bias/variance/risk, MME, MLE"),
      slot("evening", "Python · W10", "Exceptions, classes/objects, inheritance"),
      slot("night", "Python mock", "1 timed run, no AI"),
    ]),
    day("2026-12-28", "W10", [
      slot("morning", "Maths 2 · W10", "Steepest ascent/descent, tangent hyperplanes, critical points"),
      slot("afternoon", "Stats 2 · W10", "Bayesian estimation, priors, model estimation"),
      slot("evening", "Python · OPPE 2 drill", "Dict/list nesting, parsing, edge cases"),
      slot("night", "Maths 2 error sheet", "Go back over your logged mistakes", { host: "any" }),
    ]),
    day("2026-12-29", "W11–W12 + mocks", [
      slot("morning", "Maths 2 · W11–W12", "Hessian matrix, local extrema f(x,y) & f(x,y,z), differentiability"),
      slot("afternoon", "Stats 2 · W11", "Hypothesis testing, size/power, p-values, z-test"),
      slot("evening", "Python · 2 OPPE mocks", "Both timed, no AI"),
      slot("night", "Stats 2 formula card", "Bring it up to date", { host: "any" }),
    ]),
    day("2026-12-30", "PYQs + mocks", [
      slot("morning", "Maths 2 · W1–W6 PYQs", "On paper, then error log"),
      slot("afternoon", "Stats 2 · W12", "t-test, chi-squared test for variance, two-sample z/F tests"),
      slot("evening", "Python · 2 OPPE mocks", "Both timed, no AI"),
      slot("night", "OPPE bug log", "Go over the bugs from your mocks", { host: "any" }),
    ]),
    taper("2026-12-31", slot("evening", "Python · 1 mock", "Timed, no AI"), { free: ["night"] }),
    taper("2027-01-01", slot("evening", "Python · 1 mock", "Timed, no AI"), { free: ["night"] }),
    // The day before OPPE 2 stays light, so it takes in nothing.
    taper("2027-01-02", slot("evening", "Python · light review", "45 min only")),
    // Exam timings come from the hall ticket, so exam days have no clock times.
    day("2027-01-03", "Python OPPE 2", [
      slot("Before the exam", "Quick scan", "30 min in the morning, nothing more"),
      slot("Exam", "Python OPPE 2", "Check your hall ticket for the time"),
      slot("After the exam", "Maths 2 review", "90 min on Hessian & extrema"),
    ], { exam: "OPPE 2" }),
    day("2027-01-04", "Weak-topic drills", [
      slot("morning", "Maths 2 · W7–W12", "Weak-topic drills", { host: "same" }),
      slot("afternoon", "Stats 2 · W7–W12", "Weak-topic drills", { host: "same" }),
      slot("evening", "Python · W11 + W12 check", "NumPy, Pandas, Matplotlib", { verify: "W12" }),
      errorRedo(),
    ]),
    day("2027-01-05", "Full End Term PYQs", [
      slot("morning", "Maths 2 · End Term PYQ", "Full paper, timed"),
      slot("afternoon", "Stats 2 · End Term PYQ", "Full paper, timed"),
      slot("evening", "Python · W8–W11", "Output tracing"),
      slot("night", "Formula sheet", "Rewrite the 2-page sheet", { host: "any" }),
    ]),
    alternatePyqs("2027-01-06"),
    alternatePyqs("2027-01-07"),
    alternatePyqs("2027-01-08"),
    day("2027-01-09", "Light day", [
      slot("Light session", "Formula & theorem scan", "2 hours"),
      slot("Get ready", "ID & admit card check", "Pack them for tomorrow"),
    ]),
    day("2027-01-10", "End Term", [
      slot("Before the exam", "Quick scan", "30 min in the morning, nothing more"),
      slot("Exam", "End Term examinations", "Check your hall ticket for the time"),
    ], { exam: "End Term" }),
  ],
  // Slots marked "Not done": { id: "date/time", after: last date it was missed, to: "date/time" or null }.
  missed: [],
  resources: [
    { course: "Maths 2", links: [
      ["Khan Academy: linear algebra", "https://www.khanacademy.org/math/linear-algebra"],
      ["Khan Academy: multivariable calculus", "https://www.khanacademy.org/math/multivariable-calculus"],
      ["3Blue1Brown: Essence of Linear Algebra", "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab"],
      ["Professor Dave: Mathematics (All Of It)", "https://www.youtube.com/playlist?list=PLybg94GvOJ9FoGQeUMFZ4SWZsr30jlUYK"]] },
    { course: "Stats 2", links: [
      ["Khan Academy: statistics", "https://www.khanacademy.org/math/ap-statistics"],
      ["Khan Academy: confidence intervals", "https://www.khanacademy.org/math/statistics-probability/confidence-intervals-one-sample"],
      ["Khan Academy: significance tests", "https://www.khanacademy.org/math/statistics-probability/significance-tests-one-sample"],
      ["StatQuest", "https://www.youtube.com/@statquest"]] },
    { course: "Python", links: [
      ["Corey Schafer: Python tutorials", "https://www.youtube.com/playlist?list=PL-osiE80TeTskrapNbzXhwoFUiLCjGgY7"],
      ["CS50P", "https://cs50.harvard.edu/python/"],
      ["CampusX: 100 Days of Python Programming", "https://www.youtube.com/playlist?list=PLKnIA16_Rmvb1RYR-iTA_hzckhdONtSW4"],
      ["CampusX: NumPy", "https://www.youtube.com/playlist?list=PLKnIA16_Rmvb-ToL3RQ_bwxG4_ND-0-DT"],
      ["CampusX: Pandas", "https://www.youtube.com/playlist?list=PLKnIA16_RmvbR85fgbfVRKOiMokUKVupy"],
      ["freeCodeCamp: Python course (video)", "https://www.youtube.com/watch?v=eWRfhZUzrAc"],
      ["freeCodeCamp: Python certification", "https://www.freecodecamp.org/learn/python-v9/"]] },
  ],
};

export const isSprintState = (s) =>
  !!s && s.version === iitmSprintSeed.version && ["timelines", "checklist", "days"].every((k) => Array.isArray(s[k]));

// The plan always comes from the seed; only ticks, missed slots and the open/closed state come from saved data.
export function withSavedProgress(saved) {
  const keep = (list, old, id, flag) => {
    const on = new Set(old.filter((x) => x && x[flag] === true).map((x) => x[id]));
    return list.map((x) => ({ ...x, [flag]: on.has(x[id]) }));
  };
  const isSlot = (id) => iitmSprintSeed.days.some((d) =>
    d.slots.some((s) => s.time && `${d.date}/${s.time}` === id) || d.free.some((t) => `${d.date}/${t}` === id));
  return {
    ...iitmSprintSeed,
    missed: (Array.isArray(saved.missed) ? saved.missed : [])
      .filter((m) => m && isSlot(m.id) && (m.to === null || isSlot(m.to)))
      .map((m) => ({ id: m.id, after: String(m.after), to: m.to })),
    plannerOpen: saved.plannerOpen !== false,
    timelines: keep(iitmSprintSeed.timelines, saved.timelines, "id", "done"),
    checklist: keep(iitmSprintSeed.checklist, saved.checklist, "id", "checked"),
    days: keep(iitmSprintSeed.days, saved.days, "date", "done"),
  };
}

// Earlier sprint versions, such as iitm_tracker_sprint_v2 and iitm_tracker_planner_v1. Marks and notes use a different key.
function clearLegacySprintKeys() {
  Object.keys(localStorage)
    .filter((k) => /^iitm_tracker_(sprint|planner)_/.test(k) && k !== IITM_SPRINT_STORAGE_KEY)
    .forEach((k) => localStorage.removeItem(k));
}

export function hydrateTrackerState() {
  try {
    clearLegacySprintKeys();
    const raw = localStorage.getItem(IITM_SPRINT_STORAGE_KEY);
    let saved = null;
    try { saved = JSON.parse(raw); } catch (e) { /* unreadable: start from the seed */ }
    if (isSprintState(saved)) return withSavedProgress(saved);
    localStorage.setItem(IITM_SPRINT_STORAGE_KEY, JSON.stringify(iitmSprintSeed));
  } catch (e) { /* blocked storage: start from the seed */ }
  return iitmSprintSeed;
}
