"use client";

import { useRef } from "react";

import { useRafScroll } from "@/shared/hooks/use-raf-scroll";

// Thin scroll-progress bar pinned under the mobile docs bar, or to the top of
// the window on desktop, where the docs have no header. Tracks how far
// the reader has scrolled through the document (0..1) and drives a scaleX fill.
// The fill is written straight to the element's style: it changes on every
// scroll frame, and nothing else in the tree depends on it, so routing it
// through React state would only re-render the component once per frame.
export function ReadingProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useRafScroll(() => {
    // Set at commit, before the subscription starts, and the subscription
    // ends on unmount, so the element is always there when this runs.
    const bar = barRef.current!;
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.transform = `scaleX(${progress})`;
  }, []);

  return (
    <div className="fixed inset-x-0 top-14 z-40 h-0.5 md:top-0 print:hidden" aria-hidden="true">
      <div
        ref={barRef}
        className="from-accent to-accent-bright h-full origin-left bg-linear-to-r transition-transform duration-75"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
