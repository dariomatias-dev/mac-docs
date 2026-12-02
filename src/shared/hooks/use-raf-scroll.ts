import { useEffect } from "react";

// One scroll/resize listener pair and at most one animation frame per tick,
// shared by every subscriber on the page, instead of a listener pair and a
// frame per component. Each subscriber still runs once (deferred to the next
// frame) when it subscribes, and again after every scroll/resize.
const subscribers = new Set<() => void>();
// Subscribers that joined since the last frame and still owe their first run.
const joining = new Set<() => void>();
let frame = 0;
let scrolled = false;

function tick() {
  frame = 0;
  const run = scrolled ? [...subscribers] : [...joining];
  scrolled = false;
  joining.clear();
  for (const callback of run) callback();
}

function schedule() {
  if (!frame) frame = requestAnimationFrame(tick);
}

function onScroll() {
  scrolled = true;
  schedule();
}

function subscribe(callback: () => void) {
  if (subscribers.size === 0) {
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
  }
  subscribers.add(callback);
  joining.add(callback);
  schedule();

  return () => {
    subscribers.delete(callback);
    joining.delete(callback);
    if (subscribers.size > 0) return;
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onScroll);
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    scrolled = false;
  };
}

// Runs `callback` once (deferred to the next frame) and again on every
// scroll/resize, throttled to one call per animation frame.
export function useRafScroll(callback: () => void, deps: readonly unknown[]) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => subscribe(callback), deps);
}
