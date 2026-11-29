"use client";

import { useState } from "react";

import { useRafScroll } from "@/shared/hooks/use-raf-scroll";
import { cn } from "@/shared/lib/cn";

import type { ReactNode } from "react";

/**
 * Sticky header shell: transparent while the page sits at the top, so it
 * blends into the hero, and a blurred surface with a hairline once the page
 * scrolls under it.
 */
export function HeaderFrame({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useRafScroll(() => {
    const next = window.scrollY > 8;
    setScrolled((current) => (current === next ? current : next));
  }, []);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className={cn(
        "sticky top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-200 print:hidden",
        scrolled
          ? "border-border bg-background/80 shadow-[0_1px_12px_-6px_hsl(var(--shadow-color)/0.25)] backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      {children}
    </header>
  );
}
