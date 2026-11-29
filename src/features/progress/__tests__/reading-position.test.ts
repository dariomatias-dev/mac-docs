import { beforeEach, describe, expect, it } from "vitest";

import {
  READING_POSITION_KEY,
  getPosition,
  isResumable,
  readRawPositions,
  savePosition,
} from "../lib/reading-position";

const at = (ratio: number, time = 1) => ({
  headingId: "h",
  headingText: "Seção",
  ratio,
  at: time,
});

describe("reading position", () => {
  beforeEach(() => localStorage.clear());

  it("saves and reads back a page's position", () => {
    savePosition("/a", at(0.4));
    expect(getPosition(readRawPositions(), "/a")).toMatchObject({ ratio: 0.4, headingId: "h" });
    expect(getPosition(readRawPositions(), "/b")).toBeNull();
  });

  it("survives malformed storage", () => {
    localStorage.setItem(READING_POSITION_KEY, "{oops");
    expect(getPosition(readRawPositions(), "/a")).toBeNull();
    savePosition("/a", at(0.5));
    expect(getPosition(readRawPositions(), "/a")?.ratio).toBe(0.5);
  });

  it("keeps only the most recent pages", () => {
    for (let i = 0; i < 65; i++) savePosition(`/p${i}`, at(0.5, i));
    const stored = JSON.parse(localStorage.getItem(READING_POSITION_KEY) ?? "{}");
    expect(Object.keys(stored)).toHaveLength(60);
    expect(stored["/p0"]).toBeUndefined();
    expect(stored["/p64"]).toBeDefined();
  });

  it("offers only positions past the intro and before the end", () => {
    expect(isResumable(null)).toBe(false);
    expect(isResumable(at(0.02))).toBe(false);
    expect(isResumable(at(0.5))).toBe(true);
    expect(isResumable(at(0.99))).toBe(false);
  });
});
