import { useCallback, useSyncExternalStore } from "react";

import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeToProgress,
  toggleCompleted,
  updateProgress,
  withVisit,
} from "../lib/progress-store";

import type { LastVisit } from "../progress.types";

const noopSubscribe = () => () => {};

/**
 * The student's progress, shared by every component on the page and kept in
 * sync across tabs. `hydrated` is false on the server and during hydration,
 * when the stored value is not readable yet.
 */
export function useProgress() {
  const progress = useSyncExternalStore(
    subscribeToProgress,
    getProgressSnapshot,
    getServerProgressSnapshot,
  );
  const hydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  const isCompleted = useCallback(
    (href: string) => progress.completed.includes(href),
    [progress.completed],
  );
  const toggle = useCallback(
    (href: string) => updateProgress((current) => toggleCompleted(current, href)),
    [],
  );
  const recordVisit = useCallback(
    (visit: Omit<LastVisit, "at">) =>
      updateProgress((current) => withVisit(current, { ...visit, at: Date.now() })),
    [],
  );

  return { progress, hydrated, isCompleted, toggle, recordVisit };
}
