import type { LastVisit, StudyProgress } from "../progress.types";

/** localStorage key holding the student's progress, versioned for future migrations. */
export const PROGRESS_STORAGE_KEY = "study-progress:v1";

/** Fired on `window` when this tab writes progress (the `storage` event only reaches other tabs). */
const CHANGE_EVENT = "study-progress-change";

export const EMPTY_PROGRESS: StudyProgress = { completed: [], last: null };

function isLastVisit(value: unknown): value is LastVisit {
  if (typeof value !== "object" || value === null) return false;
  const visit = value as Record<string, unknown>;
  return (
    typeof visit.href === "string" &&
    typeof visit.title === "string" &&
    typeof visit.at === "number" &&
    (visit.module === undefined || typeof visit.module === "string")
  );
}

/** Parses stored JSON, dropping anything malformed instead of throwing. */
export function parseProgress(raw: string | null): StudyProgress {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const completed = Array.isArray(data.completed)
      ? data.completed.filter((href): href is string => typeof href === "string")
      : [];
    return { completed: [...new Set(completed)], last: isLastVisit(data.last) ? data.last : null };
  } catch {
    return EMPTY_PROGRESS;
  }
}

// Snapshot cache: useSyncExternalStore needs the same object back until the
// stored value actually changes, or it re-renders forever.
let cachedRaw: string | null | undefined;
let cachedProgress: StudyProgress = EMPTY_PROGRESS;

function readRaw(): string | null {
  try {
    return localStorage.getItem(PROGRESS_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function getProgressSnapshot(): StudyProgress {
  const raw = readRaw();
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedProgress = parseProgress(raw);
  }
  return cachedProgress;
}

export function getServerProgressSnapshot(): StudyProgress {
  return EMPTY_PROGRESS;
}

export function subscribeToProgress(onChange: () => void): () => void {
  function onStorage(event: StorageEvent) {
    if (event.key === null || event.key === PROGRESS_STORAGE_KEY) onChange();
  }
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

export function updateProgress(update: (current: StudyProgress) => StudyProgress) {
  const next = update(getProgressSnapshot());
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
  } catch (err) {
    console.error("progress: failed to save", err);
    return;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function toggleCompleted(progress: StudyProgress, href: string): StudyProgress {
  const completed = progress.completed.includes(href)
    ? progress.completed.filter((item) => item !== href)
    : [...progress.completed, href];
  return { ...progress, completed };
}

export function withVisit(progress: StudyProgress, visit: LastVisit): StudyProgress {
  return { ...progress, last: visit };
}

/** How many of `hrefs` are completed. */
export function countCompleted(progress: StudyProgress, hrefs: readonly string[]): number {
  const done = new Set(progress.completed);
  return hrefs.reduce((total, href) => total + (done.has(href) ? 1 : 0), 0);
}
