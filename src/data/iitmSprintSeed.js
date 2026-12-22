// Exam sprint plan: the starting data, kept in this browser under its own key.
export const IITM_SPRINT_STORAGE_KEY = "iitm_tracker_sprint_v1";

export const iitmSprintSeed = {
  targetCgpaBand: "8.5+",
  examWindow: {
    oppe2Date: "2027-01-03",
    endTermDate: "2027-01-10",
  },
  dailyBlocks: [
    { id: "morning", label: "Morning (08:30–11:30)", course: "Maths 2", focus: "Khan/3B1B concept clip + GA/PYQ + error log" },
    { id: "afternoon", label: "Afternoon (13:30–16:30)", course: "Stats 2", focus: "Khan/StatQuest clarity + inference/tests + formula card" },
    { id: "evening", label: "Evening (17:30–20:00)", course: "Python OPPE 2 → End Term", focus: "No-autocomplete drills pre-Jan 3; file I/O & Pandas post-Jan 3" },
    { id: "night", label: "Night (21:30–23:15)", course: "Error log + English 2", focus: "Redo only today's wrong questions + 30 min English 2" },
  ],
  timelines: [
    { id: "m1", range: "2026-12-23..2026-12-25", title: "W1–W4 Foundations + OPPE Drills", done: false },
    { id: "m2", range: "2026-12-26..2026-12-28", title: "W5–W8 Core + Bug-Fix Drills", done: false },
    { id: "m3", range: "2026-12-29..2027-01-02", title: "W9–W10 + 2x/day OPPE 2 Mocks", done: false },
    { id: "m4", range: "2027-01-03", title: "Python OPPE 2 Exam", done: false },
    { id: "m5", range: "2027-01-04..2027-01-09", title: "W11–W12 + Full End Term PYQs", done: false },
    { id: "m6", range: "2027-01-10", title: "End Term Examinations", done: false },
  ],
  resources: {
    maths2: "https://www.khanacademy.org/math/linear-algebra",
    stats2: "https://www.khanacademy.org/math/ap-statistics",
    python: "https://www.youtube.com/playlist?list=PL-osiE80TeTskrapNbzXhwoFUiLCjGgY7",
  },
  checklist: [
    { id: "1", course: "Maths 2", label: "Clear W1-W4 matrices, Gaussian elimination & Khan clips", checked: false },
    { id: "2", course: "Maths 2", label: "Clear W5-W8 vector spaces, rank-nullity & Gram-Schmidt", checked: false },
    { id: "3", course: "Maths 2", label: "Clear W9-W12 multivariable calculus & 2 full PYQs", checked: false },
    { id: "4", course: "Stats 2", label: "Clear W1-W5 joint RVs, expectation & limit theorems", checked: false },
    { id: "5", course: "Stats 2", label: "Clear W7-W9 estimation & Bayesian inference", checked: false },
    { id: "6", course: "Stats 2", label: "Clear W10-W12 hypothesis testing & decision table", checked: false },
    { id: "7", course: "Python OPPE 2", label: "Complete 10 no-autocomplete dict/list/string coding drills", checked: false },
    { id: "8", course: "Python OPPE 2", label: "Finish 4 timed mock OPPE 2 runs before Jan 3", checked: false },
    { id: "9", course: "End Term & English", label: "Cover post-OPPE file I/O, Pandas basics & English 2 PYQs", checked: false },
  ],
};

export const isSprintState = (s) =>
  !!s && ["dailyBlocks", "timelines", "checklist"].every((k) => Array.isArray(s[k]));

export function hydrateTrackerState() {
  try {
    const existing = JSON.parse(localStorage.getItem(IITM_SPRINT_STORAGE_KEY));
    if (isSprintState(existing)) return existing;
    localStorage.setItem(IITM_SPRINT_STORAGE_KEY, JSON.stringify(iitmSprintSeed));
  } catch (e) { /* unreadable data or blocked storage: start from the seed */ }
  return iitmSprintSeed;
}
