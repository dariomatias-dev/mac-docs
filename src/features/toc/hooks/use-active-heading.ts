import { useState } from "react";

import { useRafScroll } from "@/shared/hooks/use-raf-scroll";

import { READING_LINE, activeHeadingId, type HeadingTop } from "../lib/active-heading";

import type { TocItem } from "../lib/extract-toc";

/** Reads the outline's headings from the DOM and returns the one under the reading line. */
export function measureActiveHeading(items: TocItem[]): string | null {
  const headings: HeadingTop[] = [];
  for (const item of items) {
    const el = document.getElementById(item.id);
    if (el) headings.push({ id: item.id, top: el.getBoundingClientRect().top });
  }
  return activeHeadingId(headings, {
    viewportBottom: window.innerHeight + window.scrollY,
    documentBottom: document.documentElement.scrollHeight,
    readingLine: READING_LINE,
  });
}

/** Plain scroll spy: the id of the outline entry under the reading line. */
export function useActiveHeading(items: TocItem[]) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useRafScroll(() => {
    const current = measureActiveHeading(items);
    setActiveId((id) => (id === current ? id : current));
  }, [items]);

  return activeId;
}
