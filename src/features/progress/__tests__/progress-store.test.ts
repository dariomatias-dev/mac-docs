import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  EMPTY_PROGRESS,
  PROGRESS_STORAGE_KEY,
  countCompleted,
  getProgressSnapshot,
  parseProgress,
  subscribeToProgress,
  toggleCompleted,
  updateProgress,
  withVisit,
} from "../lib/progress-store";

describe("parseProgress", () => {
  it("returns empty progress for missing or malformed data", () => {
    expect(parseProgress(null)).toEqual(EMPTY_PROGRESS);
    expect(parseProgress("not json")).toEqual(EMPTY_PROGRESS);
    expect(parseProgress(JSON.stringify({ completed: "x", last: 3 }))).toEqual(EMPTY_PROGRESS);
  });

  it("keeps valid entries, drops invalid ones and dedupes", () => {
    const raw = JSON.stringify({
      completed: ["/a", 4, "/a", "/b"],
      last: { href: "/b", title: "B", at: 1 },
    });
    expect(parseProgress(raw)).toEqual({
      completed: ["/a", "/b"],
      last: { href: "/b", title: "B", at: 1 },
    });
  });
});

describe("pure updates", () => {
  it("toggles a page on and off", () => {
    const on = toggleCompleted(EMPTY_PROGRESS, "/a");
    expect(on.completed).toEqual(["/a"]);
    expect(toggleCompleted(on, "/a").completed).toEqual([]);
  });

  it("records the last visit and counts completed pages", () => {
    const visited = withVisit(EMPTY_PROGRESS, { href: "/a", title: "A", at: 5 });
    expect(visited.last?.href).toBe("/a");
    const progress = { completed: ["/a", "/c"], last: null };
    expect(countCompleted(progress, ["/a", "/b", "/c"])).toBe(2);
  });
});

describe("store", () => {
  beforeEach(() => localStorage.clear());

  it("persists updates and notifies subscribers in the same tab", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToProgress(listener);

    updateProgress((current) => toggleCompleted(current, "/a"));

    expect(listener).toHaveBeenCalledTimes(1);
    expect(getProgressSnapshot().completed).toEqual(["/a"]);
    expect(JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY) ?? "{}")).toMatchObject({
      completed: ["/a"],
    });
    unsubscribe();
  });

  it("returns the same snapshot object while storage is unchanged", () => {
    expect(getProgressSnapshot()).toBe(getProgressSnapshot());
  });
});
