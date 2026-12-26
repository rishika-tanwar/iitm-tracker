// ═════════════ Exam sprint (daily blocks on Home, Timelines page) ═════════════
const sprint = useSprintTracker({ onSaveError: () => toast("Couldn't save: browser storage is full or blocked") });
const pctDone = (list, key) => list.length ? Math.round(list.filter(x => x[key]).length / list.length * 100) : 0;
// "Python OPPE 2" → t2_py, so sprint items share their subject's colour.
const sprintCol = name => { const id = Object.keys(SHORT).find(k => name.includes(SHORT[k].split(" ")[0])); return id ? col(id) : "var(--muted)"; };
const progressBar = (label, p) => `<div class="bar" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p}"><span style="width:${p}%"></span></div>`;

function sprintBlocks() {
  const { dailyBlocks, dailyBlocksAfterOppe2, examWindow } = sprint.state;
  const blocks = (dpDate() > examWindow.oppe2Date ? dailyBlocksAfterOppe2 : dailyBlocks).map(b => `<div class="tile2 sp-block" style="--c:${sprintCol(b.course)}">
    <div class="kpi-l">${esc(b.label)}</div><div class="sp-course">${esc(b.course)}</div><div class="muted">${esc(b.focus)}</div></div>`).join("");
  return `<div class="sp-head"><div class="sec2">Daily sprint blocks</div><button class="btn sm" data-act="go" data-v="Timelines">See timelines ${ic("right")}</button></div>
    <div class="grid g4">${blocks}</div>`;
}
function milestoneRow(m) {
  const [from, to = from] = m.range.split("..").map(toD);
  const toStart = diffD(from, TODAY), toEnd = diffD(to, TODAY);
  const when = m.done ? chip("Done", "ok") : toEnd < 0 ? chip("Overdue", "bad") : toStart <= 0 ? chip("Now", "warn") : chip(daysTxt(toStart));
  const dates = diffD(to, from) ? `${fADM(from)} – ${fADM(to)}` : fADM(from), p = m.done ? 100 : 0;
  return `<label class="sp-row${m.done ? " done" : ""}"><input type="checkbox" data-chg="sprintMilestone" data-id="${esc(m.id)}"${m.done ? " checked" : ""}>
    <span class="t"><b>${esc(m.title)}</b><span class="muted">${dates}</span></span>${when}<span class="sp-pct">${p}%</span></label>`;
}
function pageTimelines() {
  const { timelines, checklist, targetCgpaBand } = sprint.state;
  const mp = pctDone(timelines, "done"), cp = pctDone(checklist, "checked");
  const groups = [...new Set(checklist.map(i => i.course))].map(name => {
    const items = checklist.filter(i => i.course === name), p = pctDone(items, "checked");
    return `<div class="sp-group"><div class="sp-gh"><span><span class="sdot" style="background:${sprintCol(name)}"></span><b>${esc(name)}</b></span><span class="sp-pct">${p}%</span></div>
      ${items.map(i => `<label class="sp-row${i.checked ? " done" : ""}"><input type="checkbox" data-chg="sprintItem" data-id="${esc(i.id)}"${i.checked ? " checked" : ""}><span class="t">${esc(i.label)}</span></label>`).join("")}</div>`;
  }).join("");
  const summary = (title, list, key, p) => `<h4>${title}</h4><div class="sp-gh"><span class="muted">${list.filter(x => x[key]).length} of ${list.length} done</span><span class="sp-pct">${p}%</span></div>${progressBar(title, p)}`;
  return `<div class="sp-head" style="margin-bottom:16px"><div class="muted">Target CGPA ${esc(targetCgpaBand)}. Tick things off as you finish them.</div>
      <button class="btn sm" data-act="askResetSprint">Reset to seed</button></div>
    <div class="grid g2"><div class="card">${summary("Timelines", timelines, "done", mp)}<div style="margin-top:10px">${timelines.map(milestoneRow).join("")}</div></div>
    <div class="card">${summary("Sprint checklist", checklist, "checked", cp)}${groups}</div></div>`;
}
