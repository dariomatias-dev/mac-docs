import { useState } from "react";

import { useRafScroll } from "@/shared/hooks/use-raf-scroll";

import { READING_LINE, activeHeadingId, type HeadingTop } from "../lib/active-heading";

import type { TocItem } from "../lib/extract-toc";

/** Plain scroll spy: the id of the outline entry under the reading line. */
export function useActiveHeading(items: TocItem[]) {
  const [activeId, setActiveId] = useState<string | null>(null);

  useRafScroll(() => {
    const headings = items
      .map((item) => {
        const el = document.getElementById(item.id);
        return el ? { id: item.id, top: el.getBoundingClientRect().top } : null;
      })
      .filter((h): h is HeadingTop => h !== null);
    const current = activeHeadingId(headings, {
      viewportBottom: window.innerHeight + window.scrollY,
      documentBottom: document.documentElement.scrollHeight,
      readingLine: READING_LINE,
    });
    setActiveId((id) => (id === current ? id : current));
  }, [items]);

  return activeId;
}
