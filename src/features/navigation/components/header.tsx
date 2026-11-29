import { ThemeToggle } from "@/features/theme";
import { REPO_URL } from "@/shared/lib/repo";

import { GitHubLink } from "./github-link";
import { HeaderFrame } from "./header-frame";
import { HeaderNav } from "./header-nav";
import { HeaderOverflowMenu } from "./header-overflow-menu";
import { Logo } from "./logo";

import type { ReactNode } from "react";

/** Site header for every page outside /docs (see SiteChrome). */
export function Header({ search, searchMobile }: { search?: ReactNode; searchMobile?: ReactNode }) {
  return (
    <HeaderFrame>
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-4 sm:px-6">
        <Logo />

        <HeaderNav />

        <div className="ml-auto flex shrink-0 items-center gap-1">
          {search && <div className="hidden w-64 md:block">{search}</div>}
          {searchMobile && <div className="md:hidden">{searchMobile}</div>}
          <span aria-hidden="true" className="bg-border mx-2 hidden h-5 w-px md:block" />
          <ThemeToggle />
          <div className="hidden sm:flex">
            <GitHubLink href={REPO_URL} />
          </div>
          <HeaderOverflowMenu />
        </div>
      </div>
    </HeaderFrame>
  );
}
