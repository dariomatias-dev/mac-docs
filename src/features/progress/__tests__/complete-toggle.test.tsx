import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { CompleteToggle } from "../components/complete-toggle";
import { CompletionMark, ModuleProgress } from "../components/module-progress";

describe("CompleteToggle", () => {
  beforeEach(() => localStorage.clear());

  it("marks a page as studied and updates every progress widget", async () => {
    const user = userEvent.setup();
    render(
      <>
        <CompleteToggle href="/docs/a" />
        <ModuleProgress pageHrefs={["/docs/a", "/docs/b"]} />
        <CompletionMark href="/docs/a" />
      </>,
    );

    expect(screen.getByText("0 de 2 estudados")).toBeInTheDocument();
    expect(screen.queryByText("Estudado")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Marcar como estudado" }));

    expect(screen.getByRole("button", { name: "Estudado" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("1 de 2 estudados")).toBeInTheDocument();
  });

  it("lets the full variant undo the mark", async () => {
    const user = userEvent.setup();
    render(<CompleteToggle href="/docs/a" variant="full" />);

    await user.click(screen.getByRole("button", { name: "Marcar como estudado" }));
    expect(screen.getByText("Tópico estudado")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Desmarcar" }));
    expect(screen.getByText("Terminou este tópico?")).toBeInTheDocument();
  });
});
