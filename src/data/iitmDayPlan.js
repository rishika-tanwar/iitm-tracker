// Day-by-day sprint shown on the Planner page, 23 Dec 2026 to 10 Jan 2027.
export const IITM_PLANNER_STORAGE_KEY = "iitm_tracker_planner_v1";

export const iitmLinks = {
  kaMatrices: ["Khan: linear algebra", "https://www.khanacademy.org/math/linear-algebra"],
  kaSpaces: ["Khan: vector spaces", "https://www.khanacademy.org/math/linear-algebra/vectors-and-spaces"],
  threeBlue: ["3Blue1Brown", "https://www.youtube.com/playlist?list=PLZHQObOWTQDPD3MizzM2xVFitgF8hE_ab"],
  kaOrtho: ["Khan: orthogonality", "https://www.khanacademy.org/math/linear-algebra/alternate-bases"],
  kaMulti: ["Khan: multivariable calculus", "https://www.khanacademy.org/math/multivariable-calculus"],
  kaStats: ["Khan: statistics", "https://www.khanacademy.org/math/ap-statistics"],
  statQuest: ["StatQuest", "https://www.youtube.com/@statquest"],
  kaIntervals: ["Khan: confidence intervals", "https://www.khanacademy.org/math/statistics-probability/confidence-intervals-one-sample"],
  kaTests: ["Khan: significance tests", "https://www.khanacademy.org/math/statistics-probability/significance-tests-one-sample"],
  corey: ["Corey Schafer", "https://www.youtube.com/playlist?list=PL-osiE80TeTskrapNbzXhwoFUiLCjGgY7"],
  cs50p: ["CS50P", "https://cs50.harvard.edu/python/"],
  techTim: ["Tech With Tim", "https://www.youtube.com/@TechWithTim"],
  unknown: ["Unknown IITians", "https://www.youtube.com/@unknowniitians"],
  iitmYt: ["IIT Madras BS Degree Programme", "https://www.youtube.com/@IITMadrasBSDegreeProgramme"],
  scholarHub: ["IITM Scholar Hub", "https://iitm-scholar-hub.pages.dev/"],
  eduverse: ["EduVerse Notes", "https://eduverse.study/notes"],
  pyCourse: ["BSCS1002 course page", "https://study.iitm.ac.in/ds/course_pages/BSCS1002.html"],
};

const MATHS_STEPS = ["20 min formula & theorem scan", "Week GA & PYQs on paper", "Clip only for failed subtopics, then error log"];
const STATS_STEPS = ["Re-derive key assumptions & conditions", "Numericals & case-style MCQs", "Log every trap, update the formula card"];
const CODE_STEPS = ["2 timed coding drills", "No AI or autocomplete"];
const FILE_STEPS = ["File I/O, modules, NumPy/Pandas snippets", "Mixed Maths 2 / Stats 2 mock review"];
const PYQ_STEPS = ["1 full timed PYQ", "Rebuild the 2-page formula sheet from memory", "Log every error"];

const morning = (topic, also, links, steps = MATHS_STEPS) => ({ label: "Morning (08:30–11:30)", course: "Maths 2", topic, also, steps, links });
const afternoon = (topic, also, links, steps = STATS_STEPS) => ({ label: "Afternoon (13:30–16:30)", course: "Stats 2", topic, also, steps, links });
const evening = (course, topic, also, links, steps = CODE_STEPS) => ({ label: "Evening (17:30–20:00)", course, topic, also, steps, links });
const night = (english) => ({ label: "Night (21:30–23:15)", course: "Error log + English 2", topic: "Light finish",
  steps: ["45 min redoing only today's wrong questions", `30 min ${english}`] });
// Exam timings come from the hall ticket, so exam days have no clock times.
const examDay = (course, exam, before, tip) => [
  { label: "Before the exam", course, topic: before, steps: ["No new topics"] },
  { label: "Exam", course, topic: exam, steps: [...tip, "Check your hall ticket for the time and centre"] },
  { label: "After the exam", course: "Rest", topic: "Nothing planned" },
];

export const iitmDayPlan = [
  { from: "2026-12-23", to: "2026-12-25", title: "W1–W4 foundations", slots: [
    morning("Matrices, determinants & Gaussian elimination", "Vector spaces, basis, rank & nullity", ["kaMatrices", "threeBlue"]),
    afternoon("Joint discrete/continuous RVs & expectation", "Distributions, variance, sampling basics", ["kaStats", "statQuest"]),
    evening("Python", "Strings, lists & dicts", "Conditionals, loops, ranges, tuples", ["corey", "cs50p"]),
    night("English 2 past paper or comprehension")] },
  { from: "2026-12-26", to: "2026-12-28", title: "W5–W8 core", slots: [
    morning("Vector spaces, basis, rank-nullity & Gram-Schmidt", "Linear maps, kernel/image, projections, rotations", ["kaSpaces", "threeBlue", "kaOrtho"]),
    afternoon("Sampling & confidence intervals", "Estimators, hypothesis test mechanics", ["kaIntervals", "statQuest"]),
    evening("Python", "Nested structures & OPPE 1-style bug fixes", "Comprehensions, dict/set transforms, input parsing", ["corey", "techTim"]),
    night("English 2 past paper or comprehension")] },
  { from: "2026-12-29", to: "2027-01-02", title: "W9–W10 + 2x/day OPPE 2 mocks",
    notes: [{ from: "2027-01-01", to: "2027-01-02", text: "Taper option: 60–90 min of formulas and PYQs each for Maths 2 and Stats 2, and one light Python drill instead of two mocks." }],
    slots: [
      morning("Gradients & Hessian", "Multivariable optimisation", ["kaMulti"]),
      afternoon("Bayesian estimation & hypothesis tests", "Regression, ANOVA, chi-square", ["kaIntervals", "kaTests"]),
      evening("Python", "2 timed OPPE 2 mocks", "Empty inputs, sorting keys, output formatting", ["corey", "techTim"], ["Full timed runs", "No AI or autocomplete"]),
      night("English 2 past paper or comprehension")] },
  { from: "2027-01-03", to: "2027-01-03", title: "Python OPPE 2", exam: "OPPE 2",
    slots: examDay("Python", "Python OPPE 2", "Light 30-min edge-case review only", []) },
  { from: "2027-01-04", to: "2027-01-06", title: "W11–W12 + weak-week patch",
    notes: [{ text: "Weak-week patch: go back over your 2 lowest-scoring weeks from before OPPE 2." }],
    slots: [
      morning("Extrema & review", "Finish multivariable calculus and Hessian", ["kaMulti"]),
      afternoon("Hypothesis testing II & revision", "Remaining inference weeks", ["kaTests", "statQuest"]),
      evening("Python / End Term", "File I/O & Pandas basics", "Modules, NumPy", ["techTim", "pyCourse"], FILE_STEPS),
      night("English 2 drills")] },
  { from: "2027-01-07", to: "2027-01-09", title: "Full timed PYQs + 2-page formula sheet", slots: [
    morning("Full timed Maths 2 PYQ", "", ["unknown"], PYQ_STEPS),
    afternoon("Full timed Stats 2 PYQ", "", ["unknown"], PYQ_STEPS),
    evening("Python / End Term", "File I/O & Pandas basics", "Modules, NumPy", ["techTim", "pyCourse"], FILE_STEPS),
    night("English 2 timed PYQs")] },
  { from: "2027-01-10", to: "2027-01-10", title: "End Term", exam: "End Term",
    slots: examDay("End Term", "End Term exams", "Calm 30-min formula scan only", ["High-confidence questions first, messy derivations last"]) },
];

export const iitmStudyRules = [
  "Try the graded assignment or PYQ first for 10 min, watch a clip at 1.5x–2x only where you're stuck, then solve against the clock.",
  "Don't watch every default lecture at 1x.",
  "Python drills go in VS Code or Codespaces with no AI and no autocomplete.",
];

export const iitmSources = [
  { course: "Maths 2", rows: [
    ["W1–2", "Matrices, determinants, Gaussian elimination", ["kaMatrices"]],
    ["W3–6", "Vector spaces, basis, rank-nullity, linear maps", ["kaSpaces", "threeBlue"]],
    ["W7–8", "Inner products, orthogonality, Gram-Schmidt", ["kaOrtho"]],
    ["W9–12", "Partial derivatives, gradients, Hessian, extrema", ["kaMulti"]]] },
  { course: "Stats 2", rows: [
    ["W1–5", "Joint RVs, covariance, expectation, limit theorems", ["kaStats", "statQuest"]],
    ["W7–9", "Point and interval estimation, MLE, Bayesian", ["kaIntervals"]],
    ["W10–12", "Hypothesis testing, p-values, error types, regression", ["kaTests"]]] },
  { course: "Python", rows: [
    ["Core", "Syntax, loops, strings, lists, dicts, sets", ["corey", "cs50p"]],
    ["OPPE 2", "File I/O, exceptions, comprehensions, sorting keys", ["techTim"]],
    ["Weeks", "Which topic falls in which week", ["pyCourse"]]] },
  { course: "All subjects", rows: [
    ["Revision", "Week-by-week and End Term fastrack revision", ["unknown"]],
    ["Live", "Live doubt sessions and week summaries", ["iitmYt"]],
    ["Notes", "Topic maps, PYQs and PDF notes", ["scholarHub", "eduverse"]]] },
];
