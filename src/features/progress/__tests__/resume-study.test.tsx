import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { ResumeStudy } from "../components/resume-study";
import { VisitTracker } from "../components/visit-tracker";

const modules = [{ title: "Matrizes", href: "/docs/m", pageHrefs: ["/docs/m/a", "/docs/m/b"] }];
const start = { href: "/docs/m", title: "Matrizes" };

describe("ResumeStudy", () => {
  beforeEach(() => localStorage.clear());

  it("points a first-time visitor at the first module", () => {
    render(<ResumeStudy modules={modules} start={start} />);

    expect(screen.getByRole("link", { name: /Comece por Matrizes/ })).toHaveAttribute(
      "href",
      "/docs/m",
    );
  });

  it("resumes at the last visited page", () => {
    render(
      <>
        <VisitTracker href="/docs/m/b" title="Tipos de matrizes" />
        <ResumeStudy modules={modules} start={start} />
      </>,
    );

    const link = screen.getByRole("link", { name: /Continue de onde parou/ });
    expect(link).toHaveAttribute("href", "/docs/m/b");
    expect(link).toHaveTextContent("Tipos de matrizes");
  });
});
