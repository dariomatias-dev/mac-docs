import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { StudyBar } from "../study-bar";

const items = [{ id: "uniao", text: "União", depth: 2 as const }];

describe("StudyBar", () => {
  it("renders the page title, actions and a labelled next link", () => {
    render(
      <StudyBar
        title="Operações com conjuntos"
        items={items}
        actions={<button type="button">Marcar</button>}
        next={{ href: "/docs/b", title: "Produto cartesiano" }}
      />,
    );

    expect(screen.getByText("Operações com conjuntos")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Avançar para Produto cartesiano", hidden: true }),
    ).toHaveAttribute("href", "/docs/b");
  });

  it("stays inert until the page title scrolls away", () => {
    const { container } = render(<StudyBar title="T" items={items} />);
    expect(container.querySelector("[inert]")).not.toBeNull();
  });
});
