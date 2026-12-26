// Exam sprint plan, 26 Dec 2026 (2:00 PM) to 10 Jan 2027, kept in this browser under its own key.
export const IITM_SPRINT_STORAGE_KEY = "iitm_tracker_sprint_v4";

// A sprint day ends at 2:00 AM, so its late slot is after midnight on the next calendar date.
const TIMES = {
  afternoon: "Afternoon (2:00 PM – 5:00 PM)",
  evening: "Evening (6:00 PM – 8:30 PM)",
  night: "Night (9:30 PM – 12:00 AM)",
  late: "Late night (12:30 AM – 2:00 AM)",
};
// label: replaces the usual times for that slot.
// verify: weeks whose topics still need checking against the portal syllabus.
// host: which missed topics this lighter slot can take in, "any" or only the "same" subject.
// repeats: an open-ended review slot, so there is nothing to carry over if it's missed.
const slot = (time, title, topic, { label = "", verify = "", host = "", repeats = false } = {}) =>
  ({ time: TIMES[time] ? time : "", label: label || TIMES[time] || time, title, topic, verify, host, movable: !!TIMES[time] && !repeats });
const errorRedo = (topic, options) => slot("late", "Error redo", topic, { host: "any", repeats: true, ...options });
// free: empty times that can take in a missed topic.
const day = (date, title, slots, { exam = "", free = [] } = {}) => ({ date, title, slots, exam, free, done: false });

export const iitmSprintSeed = {
  version: 4,
  targetCgpaBand: "8.5+",
  examWindow: {
    oppe2Date: "2027-01-03",
    endTermDate: "2027-01-10",
  },
  plannerOpen: true,
  dailyBlocks: [
    { id: "afternoon", label: TIMES.afternoon, course: "Python", focus: "OPPE 2 first: W1–W10, then 3 timed mocks" },
    { id: "evening", label: TIMES.evening, course: "Maths 2", focus: "20-min clip → paper PYQs/GAs → error log" },
    { id: "night", label: TIMES.night, course: "Stats 2", focus: "20-min clip → distributions/tests/MCQs → formula card" },
    { id: "late", label: TIMES.late, course: "Error redo", focus: "Redo wrong questions + a short Python drill" },
  ],
  dailyBlocksAfterOppe2: [
    { id: "afternoon", label: TIMES.afternoon, course: "Maths 2", focus: "Timed PYQs on paper → error log" },
    { id: "evening", label: TIMES.evening, course: "Stats 2", focus: "Timed PYQs on paper → formula card" },
    { id: "night", label: TIMES.night, course: "Python", focus: "W8–W11 output tracing, MCQs & W12 check" },
    { id: "late", label: TIMES.late, course: "Error redo", focus: "Redo wrong questions + formula sheet" },
  ],
  timelines: [
    { id: "m1", range: "2026-12-26..2027-01-02", title: "Python OPPE 2 Push + Core", done: false },
    { id: "m2", range: "2027-01-03", title: "Python OPPE 2 Exam", done: false },
    { id: "m3", range: "2027-01-04..2027-01-09", title: "End Term Lock", done: false },
    { id: "m4", range: "2027-01-10", title: "End Term Examinations", done: false },
  ],
  checklist: [
    { id: "1", course: "Maths 2", label: "Clear W1–W4 matrices, Gaussian elimination & vector spaces", checked: false },
    { id: "2", course: "Maths 2", label: "Clear W5–W8 linear maps, orthogonality & Gram-Schmidt", checked: false },
    { id: "3", course: "Maths 2", label: "Clear W9–W12 gradients, Hessian & local extrema", checked: false },
    { id: "4", course: "Stats 2", label: "Clear W1–W4 joint PMFs, expectation & CDF/PDF", checked: false },
    { id: "5", course: "Stats 2", label: "Clear W5–W8 joint densities, MGFs & CLT", checked: false },
    { id: "6", course: "Stats 2", label: "Clear W9–W12 estimation, Bayesian & hypothesis tests", checked: false },
    { id: "7", course: "Python OPPE 2", label: "Clear W1–W10 topics", checked: false },
    { id: "8", course: "Python OPPE 2", label: "Finish 3 timed mocks before Jan 3", checked: false },
    { id: "9", course: "End Term", label: "Cover Python W11 & check W12 on the portal", checked: false },
    { id: "10", course: "End Term", label: "Finish full timed Maths 2 & Stats 2 PYQs", checked: false },
    { id: "11", course: "End Term", label: "Rewrite the 2-page formula sheet", checked: false },
  ],
  days: [
    day("2026-12-26", "2:00 PM kickoff", [
      slot("afternoon", "Python · W1–W3", "Strings, slicing, conditionals, loops"),
      slot("evening", "Maths 2 · W1–W2", "Vectors, matrices, determinants, Cramer's rule, Gaussian elimination"),
      slot("night", "Stats 2 · W1–W2", "Joint/marginal/conditional PMFs, independence, sum/min/max"),
      errorRedo("5 missed Python edge cases + row-reduction recall"),
    ]),
    day("2026-12-27", "W3–W5", [
      slot("afternoon", "Python · W4–W5", "Lists/sets/tuples, comprehensions, dicts, lambda/zip/map/filter, matrix mult"),
      slot("evening", "Maths 2 · W3–W4", "Vector spaces, independence, basis, rank/dimension"),
      slot("night", "Stats 2 · W3–W4", "Expectation, variance, covariance, CDF/PDF"),
      errorRedo("Wrong questions + 5 dict/list drills"),
    ]),
    day("2026-12-28", "W5–W8", [
      slot("afternoon", "Python · W6–W7 check + W8", "File handling, big files, Caesar cipher", { verify: "W6–W7" }),
      slot("evening", "Maths 2 · W5–W6", "Null space/nullity, linear maps, ordered bases, kernel/image"),
      slot("night", "Stats 2 · W5–W6", "Continuous RVs, jointly continuous, conditional density"),
      errorRedo("Wrong questions + file I/O sheet"),
    ]),
    day("2026-12-29", "W7–W9", [
      slot("afternoon", "Python · W9", "Recursion, recursive sorting, binary search"),
      slot("evening", "Maths 2 · W7–W8", "Similarity, inner products, orthogonality, projections, Gram-Schmidt"),
      slot("night", "Stats 2 · W7–W8", "i.i.d. samples, sums of RVs, MGFs, CLT"),
      errorRedo("Wrong questions + 1 mini timed Python problem"),
    ]),
    day("2026-12-30", "W9–W11", [
      slot("afternoon", "Python · W10 + W11 overview", "Exceptions, OOP, then NumPy, Pandas, Matplotlib"),
      slot("evening", "Maths 2 · W9–W10", "Limits, partials, gradient, tangent hyperplanes, critical points"),
      slot("night", "Stats 2 · W9–W10", "Bias/variance/risk, MME, MLE, Bayesian estimation"),
      errorRedo("Wrong questions + W12 portal check", { verify: "W12" }),
    ]),
    day("2026-12-31", "Mock 1 + W11–W12", [
      slot("afternoon", "Python · OPPE Mock 1", "Timed, then bug review"),
      slot("evening", "Maths 2 · W11–W12", "Hessian, local extrema, differentiability"),
      slot("night", "Stats 2 · W11", "Hypothesis testing, size/power, p-values, z-test"),
      slot("late", "OPPE bug log", "Log Mock 1 edge-case bugs", { host: "any" }),
    ]),
    day("2027-01-01", "Mock 2 + PYQs", [
      slot("afternoon", "Python · OPPE Mock 2", "Timed, then bug review"),
      slot("evening", "Maths 2 · W1–W6 PYQs", "On paper, then error log"),
      slot("night", "Stats 2 · W12", "t-test, chi-squared, two-sample z/F tests"),
      slot("late", "Weak Python patterns", "Patch what Mocks 1 and 2 showed", { host: "any" }),
    ]),
    // The day before OPPE 2 stays light, so it takes in nothing.
    day("2027-01-02", "Dress rehearsal, then sleep early", [
      slot("afternoon", "Python · OPPE Mock 3", "Timed dress rehearsal"),
      slot("evening", "Maths 2 · light scan", "Formulas only"),
      slot("night", "Python · light review", "Edge-case sheet, then sleep early", { label: "Night (9:30 PM – 11:00 PM)" }),
    ]),
    // Exam timings come from the hall ticket, so exam days have no clock times.
    day("2027-01-03", "Python OPPE 2", [
      slot("Before the exam", "Quick scan", "30 min only"),
      slot("Exam", "Python OPPE 2", "Check your hall ticket for the time"),
      slot("After the exam", "Rest", "Nothing planned after OPPE 2"),
    ], { exam: "OPPE 2" }),
    day("2027-01-04", "W7–W12 PYQs", [
      slot("afternoon", "Maths 2 · W7–W12 PYQs", "On paper, then error log", { host: "same" }),
      slot("evening", "Stats 2 · W7–W12 PYQs", "On paper, then formula card", { host: "same" }),
      slot("night", "Python · W8–W11 trace + W12 patch", "Output tracing, then W12 topics", { verify: "W12" }),
      errorRedo("Redo today's wrong questions"),
    ]),
    day("2027-01-05", "Full timed PYQs", [
      slot("afternoon", "Maths 2 · full timed PYQ", "On paper, exam conditions"),
      slot("evening", "Stats 2 · full timed PYQ", "On paper, exam conditions"),
      slot("night", "Redo wrong questions", "From both papers", { host: "any", repeats: true }),
      slot("late", "Formula sheet", "Rewrite the 2-page sheet", { host: "any" }),
    ]),
    day("2027-01-06", "Weak-week drills", [
      slot("afternoon", "Maths 2 · weak weeks", "Drills on your weakest weeks", { host: "same" }),
      slot("evening", "Stats 2 · weak weeks", "Drills on your weakest weeks", { host: "same" }),
      slot("night", "Python · End Term drills", "MCQs and output tracing", { host: "same" }),
    ], { free: ["late"] }),
    day("2027-01-07", "Full timed PYQs", [
      slot("afternoon", "Maths 2 · full timed PYQ", "On paper, exam conditions"),
      slot("evening", "Stats 2 · full timed PYQ", "On paper, exam conditions"),
      slot("night", "Rules drill", "Test selection & Hessian rules", { host: "any" }),
    ], { free: ["late"] }),
    day("2027-01-08", "Final weak-topic sweep", [
      slot("Any time today", "Final weak-topic sweep", "Maths 2, Stats 2 & Python, recurring mistakes only"),
    ], { free: ["evening", "night"] }),
    day("2027-01-09", "Light day", [
      slot("Light session", "Formula & theorem scan", "2 hours"),
      slot("Get ready", "ID & admit card check", "Then sleep early"),
    ]),
    day("2027-01-10", "End Term", [
      slot("Before the exam", "Calm scan", "30 min only"),
      slot("Exam", "End Term Examinations", "Check your hall ticket for the time"),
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

// Earlier sprint versions, such as iitm_tracker_sprint_v3 and iitm_tracker_planner_v1. Marks and notes use a different key.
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
