// Day-by-day sprint shown on the Planner page, 23 Dec 2026 to 10 Jan 2027.
export const IITM_PLANNER_STORAGE_KEY = "iitm_tracker_planner_v1";

const MORNING = "Morning (08:30–12:30)", AFTERNOON = "Afternoon (14:00–18:00)", EVENING = "Evening (19:30–22:30)";
const MATHS_HOW = "Khan/3B1B clip + GA/PYQ + error log";
const STATS_HOW = "Khan/StatQuest clarity + inference/tests + formula card";
const PYTHON_HOW = "No-autocomplete drills";
const END_TERM_HOW = "File I/O, Pandas basics & English 2 PYQs";

const studyDay = (maths, stats, evening, eveningCourse, eveningHow) => [
  { label: MORNING, course: "Maths 2", topic: maths, how: MATHS_HOW, resource: "maths2" },
  { label: AFTERNOON, course: "Stats 2", topic: stats, how: STATS_HOW, resource: "stats2" },
  { label: EVENING, course: eveningCourse, topic: evening, how: eveningHow, resource: "python" },
];
// Exam timings come from the hall ticket, so exam days have no clock times.
const examDay = (course, exam, before) => [
  { label: "Before the exam", course, topic: before, how: "Nothing new today" },
  { label: "Exam", course, topic: exam, how: "Check your hall ticket for the time and centre" },
  { label: "After the exam", course: "Rest", topic: "Nothing planned", how: "" },
];

export const iitmDayPlan = [
  { from: "2026-12-23", to: "2026-12-25", title: "W1–W4",
    slots: studyDay("Matrices & Gaussian elimination", "Joint RVs & expectation", "Strings, lists & dicts", "Python", PYTHON_HOW) },
  { from: "2026-12-26", to: "2026-12-28", title: "W5–W8",
    slots: studyDay("Vector spaces, rank-nullity & Gram-Schmidt", "Sampling & CIs", "Nested structures & bug fixes", "Python", PYTHON_HOW) },
  { from: "2026-12-29", to: "2027-01-02", title: "W9–W10 + 2x/day OPPE 2 mocks",
    slots: studyDay("Gradients & Hessian", "Bayesian & hypothesis tests", "2 OPPE 2 mocks today", "Python", PYTHON_HOW) },
  { from: "2027-01-03", to: "2027-01-03", title: "Python OPPE 2", exam: "OPPE 2",
    slots: examDay("Python", "Python OPPE 2", "Light 30-min edge-case review only") },
  { from: "2027-01-04", to: "2027-01-06", title: "W11–W12 + weak-week patch",
    slots: studyDay("Extrema + weak-week patch", "Testing II + weak-week patch", "Python file I/O & Pandas, English 2", "Python / End Term", END_TERM_HOW) },
  { from: "2027-01-07", to: "2027-01-09", title: "Full timed PYQs + 2-page formula sheet",
    slots: studyDay("Full timed PYQ + rewrite formula sheet", "Full timed PYQ + rewrite formula sheet", "Full timed PYQs", "Python / End Term", END_TERM_HOW) },
  { from: "2027-01-10", to: "2027-01-10", title: "End Term", exam: "End Term",
    slots: examDay("End Term", "End Term exams", "30-min scan only") },
];
