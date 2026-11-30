import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MdxRenderer } from "../mdx-renderer";

import type { ReactElement } from "react";

// MDXRemote (rsc) is an async server component that jsdom's client renderer
// can't await. Resolve it by hand: MdxRenderer returns <MDXRemote />, so
// calling its type with its props yields the compiled tree to render.
async function renderMdx(props: Parameters<typeof MdxRenderer>[0]) {
  const element = MdxRenderer(props) as ReactElement<Record<string, unknown>>;
  const resolve = element.type as (p: Record<string, unknown>) => Promise<ReactElement>;
  return render(await resolve(element.props));
}

describe("MdxRenderer", () => {
  it("renders h2-h4 through HeadingAnchor with slug ids", async () => {
    const { container } = await renderMdx({
      source: "## Conjuntos\n\n### União\n\n#### Exemplo",
    });

    expect(screen.getByRole("heading", { level: 2, name: /Conjuntos/ })).toHaveAttribute(
      "id",
      "conjuntos",
    );
    expect(screen.getByRole("heading", { level: 3, name: /União/ })).toHaveAttribute(
      "id",
      "união",
    );
    expect(screen.getByRole("heading", { level: 4, name: /Exemplo/ })).toHaveAttribute(
      "id",
      "exemplo",
    );
    // HeadingAnchor's copy-link button proves the custom component was used.
    expect(container.querySelectorAll("h2 button, h3 button, h4 button")).toHaveLength(3);
  });

  it("makes fenced code blocks a focusable, labelled region", async () => {
    await renderMdx({ source: "```ts\nconst x = 1;\n```" });

    const region = screen.getByRole("region", { name: "Bloco de código" });
    expect(region.tagName).toBe("PRE");
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveTextContent("const x = 1;");
  });

  it("styles inline code and links", async () => {
    await renderMdx({ source: "Veja `A ∪ B` e [o guia](/docs/guia)." });

    expect(screen.getByText("A ∪ B").tagName).toBe("CODE");
    expect(screen.getByRole("link", { name: "o guia" })).toHaveAttribute("href", "/docs/guia");
  });

  it("renders GFM tables and labels task-list checkboxes by state", async () => {
    await renderMdx({
      source: "| a | b |\n| - | - |\n| 1 | 2 |\n\n- [x] feito\n- [ ] pendente",
    });

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "a" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "2" })).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Concluído" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "A fazer" })).not.toBeChecked();
  });

  it("renders blockquotes", async () => {
    await renderMdx({ source: "> Definição importante" });

    expect(screen.getByText("Definição importante").closest("blockquote")).not.toBeNull();
  });

  it("renders math through KaTeX", async () => {
    const { container } = await renderMdx({ source: "$x^2$" });

    expect(container.querySelector(".katex")).not.toBeNull();
  });

  it("lets caller components override and extend the defaults", async () => {
    await renderMdx({
      source: "[link](/x)\n\n<Destaque>novo</Destaque>",
      components: {
        a: ({ children }) => <span data-testid="custom-link">{children}</span>,
        Destaque: ({ children }) => <mark>{children}</mark>,
      },
    });

    expect(screen.getByTestId("custom-link")).toHaveTextContent("link");
    expect(screen.queryByRole("link")).not.toBeInTheDocument();
    expect(screen.getByText("novo").tagName).toBe("MARK");
  });
});
