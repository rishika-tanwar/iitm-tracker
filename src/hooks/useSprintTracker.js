// Same job as a React useSprintTracker hook, in plain JS because this app doesn't use React.
// The caller re-renders after a change.
import { hydrateTrackerState, iitmSprintSeed, isSprintState, IITM_SPRINT_STORAGE_KEY } from "../data/iitmSprintSeed.js";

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

  const resetToSeed = () => setState(() => iitmSprintSeed);
  // For restoring a backup. Ignores anything that isn't a sprint plan.
  const replaceState = (next) => { if (isSprintState(next)) setState(() => next); };
  // Picks up changes made in another tab.
  const reload = () => { state = hydrateTrackerState(); };

  return { get state() { return state; }, toggleChecklistItem, toggleMilestone, resetToSeed, replaceState, reload };
}
