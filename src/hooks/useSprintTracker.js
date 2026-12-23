// Same job as a React useSprintTracker hook, in plain JS because this app doesn't use React.
// The caller re-renders after a change.
import { hydrateTrackerState, iitmSprintSeed, isSprintState, withSavedProgress, IITM_SPRINT_STORAGE_KEY } from "../data/iitmSprintSeed.js";
import { planCatchUps } from "./planCatchUps.js";

export function useSprintTracker({ onSaveError = () => {} } = {}) {
  let state = hydrateTrackerState();

  const setState = (update) => {
    state = update(state);
    try { localStorage.setItem(IITM_SPRINT_STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { onSaveError(e); }
  };

  const toggleChecklistItem = (id) =>
    setState((prev) => ({
      ...prev,
      checklist: prev.checklist.map((item) =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));

  const toggleMilestone = (id) =>
    setState((prev) => ({
      ...prev,
      timelines: prev.timelines.map((m) =>
        m.id === id ? { ...m, done: !m.done } : m
      ),
    }));

  const toggleDay = (date) =>
    setState((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.date === date ? { ...d, done: !d.done } : d
      ),
    }));

  const setMissed = (update, now) =>
    setState((prev) => ({ ...prev, missed: planCatchUps(prev.days, update(prev.missed), prev.examWindow, now) }));

  // ids are "date/time". An id already in the list was missed again on its catch-up day, so it moves on from there.
  // The day it was missed can't also be ticked as done.
  const markNotDone = (ids, date, now) => {
    setMissed((missed) => [
      ...missed.map((m) => (ids.includes(m.id) ? { ...m, after: date } : m)),
      ...ids.filter((id) => !missed.some((m) => m.id === id)).map((id) => ({ id, after: date, to: null })),
    ], now);
    setState((prev) => ({ ...prev, days: prev.days.map((d) => (d.date === date ? { ...d, done: false } : d)) }));
  };
  const undoNotDone = (id, now) => setMissed((missed) => missed.filter((m) => m.id !== id), now);

  const togglePlanner = () => setState((prev) => ({ ...prev, plannerOpen: !prev.plannerOpen }));

  const resetToSeed = () => setState(() => iitmSprintSeed);
  // For restoring a backup. Ignores anything that isn't this version of the sprint.
  const replaceState = (next) => { if (isSprintState(next)) setState(() => withSavedProgress(next)); };
  // Picks up changes made in another tab.
  const reload = () => { state = hydrateTrackerState(); };

  return { get state() { return state; }, toggleChecklistItem, toggleMilestone, toggleDay, markNotDone, undoNotDone, togglePlanner, resetToSeed, replaceState, reload };
}
