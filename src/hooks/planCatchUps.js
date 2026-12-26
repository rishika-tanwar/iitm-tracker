// Decides which coming slot each missed topic moves to.
// The late slot is after midnight, so its hour counts on past 24.
const START = { afternoon: "14:00", evening: "18:00", night: "21:30", late: "24:30" };
const subjectOf = (title) => (/^(Maths|Stats|Python)/.exec(title) || [""])[0];
const order = (id) => { const [date, time] = id.split("/"); return `${date} ${START[time]}`; };

export function findSlot(days, id) {
  const [date, time] = id.split("/");
  return days.find((d) => d.date === date).slots.find((s) => s.time === time);
}
// Python work planned before OPPE 2 is needed for OPPE 2. Everything else is needed for the End Term.
export function neededFor(days, id, { oppe2Date, endTermDate }) {
  return /Python|OPPE/.test(findSlot(days, id).title) && id < oppe2Date ? oppe2Date : endTermDate;
}
export const hasStarted = (id, now) => order(id) <= now;

// now is "YYYY-MM-DD HH:MM", with hours past 24 after midnight (see dpNow). Topics whose new slot has already started stay where they are;
// the rest are placed again, most urgent exam first, one per slot, on a later day than they were missed.
export function planCatchUps(days, missed, examWindow, now) {
  const settled = missed.filter((m) => m.to && hasStarted(m.to, now) && m.to.slice(0, 10) > m.after);
  const waiting = missed.filter((m) => !settled.includes(m))
    .map((m) => ({ ...m, to: null, by: neededFor(days, m.id, examWindow), subject: subjectOf(findSlot(days, m.id).title) }))
    .sort((a, b) => (a.by + order(a.id) < b.by + order(b.id) ? -1 : 1));

  const taken = new Set([...missed.map((m) => m.id), ...settled.map((m) => m.to)]);
  const light = [], full = [];
  for (const d of days) {
    for (const time of d.free) light.push({ id: `${d.date}/${time}`, subject: "" });
    for (const s of d.slots) {
      if (!s.time) continue;
      const id = `${d.date}/${s.time}`, subject = subjectOf(s.title);
      if (s.host) light.push({ id, subject: s.host === "same" ? subject : "" });
      else if (subject && d.date !== dayBefore(examWindow.oppe2Date)) full.push({ id, subject });
    }
  }
  const byTime = (a, b) => (order(a.id) < order(b.id) ? -1 : 1);
  const pick = (list, m) => list.sort(byTime).find((c) =>
    !taken.has(c.id) && !hasStarted(c.id, now) && c.id.slice(0, 10) > m.after && c.id.slice(0, 10) < m.by && (!c.subject || c.subject === m.subject));

  // Lighter slots first; doubling up on a full slot of the same subject only when those run out.
  for (const list of [light, full]) for (const m of waiting) {
    if (m.to) continue;
    const found = pick(list, m);
    if (found) { m.to = found.id; taken.add(found.id); }
  }
  const placed = new Map(waiting.map((m) => [m.id, m.to]));
  return missed.map((m) => (placed.has(m.id) ? { ...m, to: placed.get(m.id) } : m));
}
function dayBefore(date) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
