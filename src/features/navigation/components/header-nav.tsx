"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { HEADER_LINKS } from "../lib/header-links";

/** Desktop header links; below `lg` they move into HeaderOverflowMenu. */
export function HeaderNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Principal" className="ml-8 hidden items-center gap-1 lg:flex">
      {HEADER_LINKS.map(({ href, label }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-control px-3 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "bg-accent-soft text-accent-dark dark:text-accent"
                : "text-muted-2 hover:bg-surface-2 hover:text-foreground"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
