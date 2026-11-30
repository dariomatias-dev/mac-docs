import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import type * as ContributorsModule from "@/features/contributors";
import type { MaterialContributor } from "@/features/contributors";

// Lets a test swap the curated data lists; unset fields fall back to the
// real ones, so the default case still renders the actual team.
const override = vi.hoisted(
  () => ({}) as { monitors?: MaterialContributor[]; material?: MaterialContributor[] },
);

vi.mock("@/features/contributors", async (importOriginal) => {
  const actual = await importOriginal<typeof ContributorsModule>();
  return {
    ...actual,
    get MONITORS() {
      return override.monitors ?? actual.MONITORS;
    },
    get MATERIAL_CONTRIBUTORS() {
      return override.material ?? actual.MATERIAL_CONTRIBUTORS;
    },
    getTeam: () =>
      actual.getTeam(
        override.monitors ?? actual.MONITORS,
        override.material ?? actual.MATERIAL_CONTRIBUTORS,
      ),
    CodeContributorsSection: () => <div>code contributors stub</div>,
  };
});

import ContribuidoresPage, { metadata } from "../page";

describe("ContribuidoresPage", () => {
  afterEach(() => {
    delete override.monitors;
    delete override.material;
  });

  it("renders a card for every monitor and material contributor", async () => {
    const { MONITORS, MATERIAL_CONTRIBUTORS } = await import("@/features/contributors");
    render(<ContribuidoresPage />);

    expect(screen.getByRole("heading", { level: 1, name: "Contribuidores" })).toBeInTheDocument();
    for (const monitor of MONITORS) {
      expect(screen.getAllByText(monitor.name).length).toBeGreaterThan(0);
    }
    for (const contributor of MATERIAL_CONTRIBUTORS) {
      expect(screen.getAllByText(contributor.name).length).toBeGreaterThan(0);
    }
  });

  it("uses the singular for a single monitor and author", () => {
    override.monitors = [{ name: "Ana", role: "Monitora", githubUrl: "https://github.com/ana" }];
    override.material = [{ name: "Bruno", role: "Autor" }];
    render(<ContribuidoresPage />);

    expect(screen.getByText("1 monitor")).toBeInTheDocument();
    expect(screen.getByText("1 autor")).toBeInTheDocument();
  });

  it("falls back to a team label for members without a GitHub profile", () => {
    override.monitors = [];
    override.material = [{ name: "Bruno", role: "Autor" }];
    render(<ContribuidoresPage />);

    expect(screen.getByText("Equipe de MAC")).toBeInTheDocument();
    // Without a profile there is no avatar for the hero strip.
    expect(screen.getByRole("list", { name: "Equipe", hidden: true })).toBeEmptyDOMElement();
  });

  it("has canonical metadata for the page", () => {
    expect(metadata.alternates).toEqual({ canonical: "/contribuidores" });
  });
});
