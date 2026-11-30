import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ActiveMobileSheetProvider } from "@/shared/providers/active-mobile-sheet-provider";

import { SidebarCollapseProvider } from "../../providers/sidebar-collapse-provider";
import { SidebarGroupsProvider } from "../../providers/sidebar-groups-provider";
import { DocsShell } from "../docs-shell";

import type { ReactNode } from "react";

vi.mock("next/navigation", () => ({ usePathname: () => "/docs/a" }));

function renderShell(searchMobile?: ReactNode) {
  return render(
    <ActiveMobileSheetProvider>
      <SidebarCollapseProvider>
        <SidebarGroupsProvider>
          <DocsShell tree={[]} searchMobile={searchMobile}>
            <p>Conteúdo da página</p>
          </DocsShell>
        </SidebarGroupsProvider>
      </SidebarCollapseProvider>
    </ActiveMobileSheetProvider>,
  );
}

describe("DocsShell", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("renders its children alongside the sidebar", () => {
    renderShell();
    expect(screen.getByText("Conteúdo da página")).toBeInTheDocument();
  });

  it("uses the narrow margin once the sidebar is collapsed", () => {
    localStorage.setItem("sidebar-collapsed", "true");
    renderShell();
    expect(screen.getByText("Conteúdo da página").parentElement).toHaveClass("md:ml-14");
  });

  it("shows the compact search trigger in the mobile bar when given", () => {
    renderShell(<button type="button">Buscar</button>);
    expect(screen.getByRole("button", { name: "Buscar" })).toBeInTheDocument();
  });
});
