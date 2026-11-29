import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { ResumeReading } from "../components/resume-reading";
import { savePosition } from "../lib/reading-position";

describe("ResumeReading", () => {
  beforeEach(() => localStorage.clear());

  it("stays hidden on a first visit", () => {
    render(<ResumeReading href="/docs/a" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("offers the section where the last visit stopped and can be dismissed", async () => {
    savePosition("/docs/a", {
      headingId: "venn",
      headingText: "Diagrama de Venn",
      ratio: 0.4,
      at: 1,
    });
    const user = userEvent.setup();
    render(<ResumeReading href="/docs/a" />);

    expect(screen.getByRole("status")).toHaveTextContent("Você parou em Diagrama de Venn");
    await user.click(screen.getByRole("button", { name: "Dispensar" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
