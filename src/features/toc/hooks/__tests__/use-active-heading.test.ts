import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useActiveHeading } from "../use-active-heading";

import type { TocItem } from "../../lib/extract-toc";

let pending: FrameRequestCallback[] = [];

function flushFrames() {
  act(() => {
    const callbacks = pending;
    pending = [];
    for (const cb of callbacks) cb(0);
  });
}

const items: TocItem[] = [
  { id: "intro", text: "Intro", depth: 2 },
  { id: "uniao", text: "União", depth: 2 },
  { id: "missing", text: "Sem elemento", depth: 3 },
  { id: "fim", text: "Fim", depth: 2 },
];

/** Mounts one element per id with the given viewport top. */
function placeHeadings(tops: Record<string, number>) {
  document.body.innerHTML = "";
  for (const [id, top] of Object.entries(tops)) {
    const el = document.createElement("h2");
    el.id = id;
    el.getBoundingClientRect = () => ({ top }) as DOMRect;
    document.body.append(el);
  }
}

function setScrollHeight(height: number) {
  Object.defineProperty(document.documentElement, "scrollHeight", {
    configurable: true,
    value: height,
  });
}

describe("useActiveHeading", () => {
  beforeEach(() => {
    pending = [];
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn((cb: FrameRequestCallback) => {
        pending.push(cb);
        return pending.length;
      }),
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.stubGlobal("innerHeight", 800);
    vi.stubGlobal("scrollY", 0);
    setScrollHeight(5000);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

  it("is null until the first frame measures the page", () => {
    placeHeadings({ intro: 300, uniao: 900, fim: 1500 });
    const { result } = renderHook(() => useActiveHeading(items));

    expect(result.current).toBeNull();
    flushFrames();
    expect(result.current).toBe("intro");
  });

  it("follows the last heading that crossed the reading line on scroll", () => {
    placeHeadings({ intro: 300, uniao: 900, fim: 1500 });
    const { result } = renderHook(() => useActiveHeading(items));
    flushFrames();

    placeHeadings({ intro: -600, uniao: 100, fim: 700 });
    window.dispatchEvent(new Event("scroll"));
    flushFrames();
    expect(result.current).toBe("uniao");
  });

  it("skips outline entries whose element is missing from the page", () => {
    placeHeadings({ intro: -900, uniao: -300, fim: 50 });
    const { result } = renderHook(() => useActiveHeading(items));
    flushFrames();

    expect(result.current).toBe("fim");
  });

  it("activates the last heading at the bottom of the document", () => {
    placeHeadings({ intro: -2000, uniao: -1200, fim: 500 });
    vi.stubGlobal("scrollY", 4200);
    const { result } = renderHook(() => useActiveHeading(items));
    flushFrames();

    expect(result.current).toBe("fim");
  });

  it("stays null when none of the outline headings exist", () => {
    const { result } = renderHook(() => useActiveHeading(items));
    flushFrames();

    expect(result.current).toBeNull();
  });
});
