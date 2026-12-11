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
  getServerProgressSnapshot,
} from "../lib/progress-store";

describe("parseProgress", () => {
  it("returns empty progress for missing or malformed data", () => {
    expect(parseProgress(null)).toEqual(EMPTY_PROGRESS);
    expect(parseProgress("")).toEqual(EMPTY_PROGRESS);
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

  it("drops visits with malformed fields but accepts an optional module", () => {
    expect(
      parseProgress(JSON.stringify({ last: { href: "/a", title: "A", at: 1, module: 2 } })).last,
    ).toBeNull();
    expect(
      parseProgress(JSON.stringify({ last: { href: "/a", title: "A", at: 1, module: "m" } })).last,
    ).toEqual({ href: "/a", title: "A", at: 1, module: "m" });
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

  it("refreshes its cached snapshot when another tab changes storage", () => {
    const first = getProgressSnapshot();
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ completed: ["/external"] }));

    expect(getProgressSnapshot()).not.toBe(first);
    expect(getProgressSnapshot().completed).toEqual(["/external"]);
  });

  it("notifies for progress and clear events, ignores unrelated storage keys, and unsubscribes", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToProgress(listener);

    window.dispatchEvent(new StorageEvent("storage", { key: "another-key" }));
    expect(listener).not.toHaveBeenCalled();

    window.dispatchEvent(new StorageEvent("storage", { key: PROGRESS_STORAGE_KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    window.dispatchEvent(new StorageEvent("storage", { key: PROGRESS_STORAGE_KEY }));
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("falls back to empty progress when storage cannot be read", () => {
    const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage unavailable");
    });

    expect(getProgressSnapshot()).toEqual(EMPTY_PROGRESS);
    getItem.mockRestore();
  });

  it("logs a failed save without dispatching a change event", () => {
    const listener = vi.fn();
    const unsubscribe = subscribeToProgress(listener);
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota exceeded");
    });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});

    updateProgress((current) => toggleCompleted(current, "/a"));

    expect(error).toHaveBeenCalledWith("progress: failed to save", expect.any(Error));
    expect(listener).not.toHaveBeenCalled();

    setItem.mockRestore();
    error.mockRestore();
    unsubscribe();
  });

  it("uses the empty snapshot during server rendering", () => {
    expect(getServerProgressSnapshot()).toBe(EMPTY_PROGRESS);
  });
});
