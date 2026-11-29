"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useRafScroll } from "@/shared/hooks/use-raf-scroll";
import { cn } from "@/shared/lib/cn";

import { useActiveHeading } from "../hooks/use-active-heading";

import type { TocItem } from "../lib/extract-toc";
import type { ReactNode } from "react";

/** Id of the page's H1; the bar shows once it has scrolled out of view. */
const TITLE_ID = "top";

/**
 * Compact bar that pins to the top of the reading column once the page
 * title scrolls away: page title, the section being read, the page's own
 * actions (passed in, e.g. "mark as studied") and a shortcut to the next
 * page, so none of them needs a scroll back up.
 */
export function StudyBar({
  title,
  items,
  actions,
  next,
}: {
  title: string;
  items: TocItem[];
  actions?: ReactNode;
  next?: { href: string; title: string } | null;
}) {
  const [visible, setVisible] = useState(false);
  const activeId = useActiveHeading(items);
  const section = items.find((item) => item.id === activeId && item.id !== TITLE_ID);

  useRafScroll(() => {
    const heading = document.getElementById(TITLE_ID);
    const shown = heading ? heading.getBoundingClientRect().bottom < 0 : false;
    setVisible((current) => (current === shown ? current : shown));
  }, []);

  return (
    // Zero-height sticky anchor: the bar overlays the content instead of
    // pushing it down when it appears. From `xl` up the outline sidebar
    // already shows the current section, so the bar is not rendered there.
    <div className="sticky top-14 z-30 h-0 md:top-0 xl:hidden print:hidden">
      <div
        inert={!visible}
        className={cn(
          "border-border bg-background shadow-soft absolute inset-x-0 top-0 flex h-14 items-center gap-3 border-b transition-[opacity,translate] duration-200 ease-out",
          visible ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0",
        )}
      >
        <div className="min-w-0 flex-1">
          <p className="text-muted truncate text-xs">{title}</p>
          <p className="text-foreground truncate text-sm font-semibold">
            {section?.text ?? "Visão geral"}
          </p>
        </div>
        {actions && <div className="hidden shrink-0 items-center gap-2 sm:flex">{actions}</div>}
        {next && (
          <Link
            href={next.href}
            aria-label={`Avançar para ${next.title}`}
            title={`Próximo: ${next.title}`}
            className="bg-accent text-accent-foreground hover:bg-accent-dark dark:hover:bg-accent-bright rounded-control inline-flex h-8 shrink-0 items-center gap-1.5 px-3 text-xs font-semibold transition-colors"
          >
            <span className="hidden sm:inline">Próximo</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
