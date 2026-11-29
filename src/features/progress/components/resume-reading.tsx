"use client";

import { BookmarkCheck, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { useRafScroll } from "@/shared/hooks/use-raf-scroll";

import {
  getPosition,
  isResumable,
  readRawPositions,
  savePosition,
  type ReadingPosition,
} from "../lib/reading-position";

/** Distance from the top of the viewport that counts as "being read". */
const READING_LINE = 120;

const noopSubscribe = () => () => {};

/** Where the reader is now: the last heading above the reading line and the scroll share. */
function currentPosition(): ReadingPosition {
  const doc = document.documentElement;
  const max = doc.scrollHeight - doc.clientHeight;
  let heading: HTMLElement | null = null;
  for (const el of document.querySelectorAll<HTMLElement>(".doc-prose :is(h2, h3)[id]")) {
    if (el.getBoundingClientRect().top <= READING_LINE) heading = el;
    else break;
  }
  return {
    headingId: heading?.id ?? null,
    headingText: heading?.textContent?.trim() || null,
    ratio: max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0,
    at: Date.now(),
  };
}

/**
 * Remembers how far down a page the student got and, on their next visit,
 * offers to jump back there. The position is written when the page is left
 * (route change, tab close), so the offer always reflects the previous visit.
 */
export function ResumeReading({ href }: { href: string }) {
  // Storage only changes when this page unmounts, so a no-op subscription
  // keeps the previous visit's value for the whole visit.
  const raw = useSyncExternalStore(noopSubscribe, readRawPositions, () => null);
  const saved = useMemo(() => getPosition(raw, href), [raw, href]);
  const [dismissed, setDismissed] = useState(false);
  const latest = useRef<ReadingPosition | null>(null);
  // Only a visit where the reader actually scrolled replaces the stored
  // position; opening a page and leaving keeps the previous one.
  const startY = useRef<number | null>(null);

  useRafScroll(() => {
    if (startY.current === null) {
      startY.current = window.scrollY;
      return;
    }
    if (window.scrollY === startY.current) return;
    latest.current = currentPosition();
    // Scrolling down on their own means the reader found their place.
    if (window.scrollY > 400) setDismissed(true);
  }, []);

  useEffect(() => {
    function persist() {
      if (latest.current) savePosition(href, latest.current);
    }
    window.addEventListener("pagehide", persist);
    return () => {
      window.removeEventListener("pagehide", persist);
      persist();
    };
  }, [href]);

  const offer = !dismissed && isResumable(saved) && !window.location.hash;
  if (!offer || !saved) return null;

  function resume() {
    if (!saved) return;
    const target = saved.headingId ? document.getElementById(saved.headingId) : null;
    if (target) {
      target.scrollIntoView({ block: "start" });
    } else {
      const doc = document.documentElement;
      window.scrollTo({ top: saved.ratio * (doc.scrollHeight - doc.clientHeight) });
    }
    setDismissed(true);
  }

  return (
    <div
      role="status"
      className="border-border bg-background shadow-lift rounded-card animate-rise fixed bottom-6 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 border p-2 pl-4 md:left-[calc(50%+9rem)] print:hidden"
    >
      <BookmarkCheck className="text-accent h-4.5 w-4.5 shrink-0" aria-hidden="true" />
      <p className="text-muted min-w-0 flex-1 truncate text-sm">
        Você parou em{" "}
        <span className="text-foreground font-medium">
          {saved.headingText ?? `${Math.round(saved.ratio * 100)}% da página`}
        </span>
      </p>
      <button
        type="button"
        onClick={resume}
        className="bg-accent text-accent-foreground hover:bg-accent-dark dark:hover:bg-accent-bright rounded-control h-8 shrink-0 cursor-pointer px-3 text-xs font-semibold transition-colors"
      >
        Continuar
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dispensar"
        className="text-muted hover:bg-surface-2 hover:text-foreground rounded-control flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
