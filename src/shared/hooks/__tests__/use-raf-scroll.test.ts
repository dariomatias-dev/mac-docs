import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useRafScroll } from "../use-raf-scroll";

let pending: FrameRequestCallback[] = [];

function flushFrames() {
  const callbacks = pending;
  pending = [];
  for (const cb of callbacks) cb(0);
}

describe("useRafScroll", () => {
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
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("calls the callback once on mount, after the frame runs", () => {
    const callback = vi.fn();
    renderHook(() => useRafScroll(callback, []));
    expect(callback).not.toHaveBeenCalled();

    flushFrames();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("calls the callback again on scroll", () => {
    const callback = vi.fn();
    renderHook(() => useRafScroll(callback, []));
    flushFrames();
    callback.mockClear();

    window.dispatchEvent(new Event("scroll"));
    flushFrames();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("calls the callback again on resize", () => {
    const callback = vi.fn();
    renderHook(() => useRafScroll(callback, []));
    flushFrames();
    callback.mockClear();

    window.dispatchEvent(new Event("resize"));
    flushFrames();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("throttles multiple scroll events to a single frame", () => {
    const callback = vi.fn();
    renderHook(() => useRafScroll(callback, []));
    flushFrames();
    callback.mockClear();

    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("scroll"));
    flushFrames();
    expect(callback).toHaveBeenCalledTimes(1);
  });

  it("serves every subscriber from a single frame per scroll", () => {
    const first = vi.fn();
    const second = vi.fn();
    renderHook(() => useRafScroll(first, []));
    renderHook(() => useRafScroll(second, []));
    flushFrames();
    first.mockClear();
    second.mockClear();
    vi.mocked(requestAnimationFrame).mockClear();

    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("resize"));
    expect(requestAnimationFrame).toHaveBeenCalledTimes(1);

    flushFrames();
    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("runs only the newcomer when a subscriber joins without a scroll", () => {
    const first = vi.fn();
    const second = vi.fn();
    renderHook(() => useRafScroll(first, []));
    flushFrames();
    first.mockClear();

    renderHook(() => useRafScroll(second, []));
    flushFrames();
    expect(second).toHaveBeenCalledTimes(1);
    expect(first).not.toHaveBeenCalled();
  });

  it("keeps serving the remaining subscribers after one unmounts", () => {
    const first = vi.fn();
    const second = vi.fn();
    const { unmount } = renderHook(() => useRafScroll(first, []));
    renderHook(() => useRafScroll(second, []));
    flushFrames();
    first.mockClear();
    second.mockClear();

    unmount();
    window.dispatchEvent(new Event("scroll"));
    flushFrames();
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("removes listeners on unmount", () => {
    const callback = vi.fn();
    const { unmount } = renderHook(() => useRafScroll(callback, []));
    flushFrames();
    callback.mockClear();

    unmount();
    window.dispatchEvent(new Event("scroll"));
    flushFrames();
    expect(callback).not.toHaveBeenCalled();
  });
});
