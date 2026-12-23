// Same job as a React useSprintTracker hook, in plain JS because this app doesn't use React.
// The caller re-renders after a change.
import { hydrateTrackerState, iitmSprintSeed, isSprintState, withSavedProgress, IITM_SPRINT_STORAGE_KEY } from "../data/iitmSprintSeed.js";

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

  const togglePlanner = () => setState((prev) => ({ ...prev, plannerOpen: !prev.plannerOpen }));

  const resetToSeed = () => setState(() => iitmSprintSeed);
  // For restoring a backup. Ignores anything that isn't this version of the sprint.
  const replaceState = (next) => { if (isSprintState(next)) setState(() => withSavedProgress(next)); };
  // Picks up changes made in another tab.
  const reload = () => { state = hydrateTrackerState(); };

  return { get state() { return state; }, toggleChecklistItem, toggleMilestone, toggleDay, togglePlanner, resetToSeed, replaceState, reload };
}
