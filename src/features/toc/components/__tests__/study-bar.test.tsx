import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { StudyBar } from "../study-bar";

import type { TocItem } from "../../lib/extract-toc";

const items: TocItem[] = [
  { id: "top", text: "Operações com conjuntos", depth: 2 },
  { id: "uniao", text: "União", depth: 2 },
];

let pending: FrameRequestCallback[] = [];

function flushFrames() {
  act(() => {
    const callbacks = pending;
    pending = [];
    for (const cb of callbacks) cb(0);
  });
}

function scroll() {
  window.dispatchEvent(new Event("scroll"));
  flushFrames();
}

/** Mounts a heading whose box sits at the given viewport top and bottom. */
function placeHeading(id: string, top: number, bottom = top + 40) {
  const el = document.getElementById(id) ?? document.body.appendChild(document.createElement("h2"));
  el.id = id;
  el.getBoundingClientRect = () => ({ top, bottom }) as DOMRect;
}

function bar(container: HTMLElement) {
  return container.querySelector<HTMLElement>("[class*='absolute']")!;
}

describe("StudyBar", () => {
  beforeEach(() => {
    pending = [];
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn((cb: FrameRequestCallback) => {
        pending.push(cb);
        return pending.length;
      }),
    );
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    vi.stubGlobal("innerHeight", 800);
    vi.stubGlobal("scrollY", 0);
    Object.defineProperty(document.documentElement, "scrollHeight", {
      configurable: true,
      value: 5000,
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.innerHTML = "";
  });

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
    expect(screen.getByRole("button", { name: "Marcar", hidden: true })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Avançar para Produto cartesiano", hidden: true }),
    ).toHaveAttribute("href", "/docs/b");
  });

  it("omits the actions and next link when there are none", () => {
    render(<StudyBar title="T" items={items} next={null} />);

    expect(screen.queryByRole("link", { hidden: true })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { hidden: true })).not.toBeInTheDocument();
  });

  it("stays inert until the page title scrolls away", () => {
    placeHeading("top", 80);
    const { container } = render(<StudyBar title="T" items={items} />);
    flushFrames();

    expect(bar(container)).toHaveAttribute("inert");
    expect(bar(container)).toHaveClass("opacity-0");

    placeHeading("top", -100);
    scroll();
    expect(bar(container)).not.toHaveAttribute("inert");
    expect(bar(container)).toHaveClass("opacity-100");

    placeHeading("top", 60);
    scroll();
    expect(bar(container)).toHaveAttribute("inert");
  });

  it("stays hidden on pages without a title anchor", () => {
    const { container } = render(<StudyBar title="T" items={items} />);
    flushFrames();
    scroll();

    expect(bar(container)).toHaveAttribute("inert");
  });

  it("names the section being read, never the page title", () => {
    placeHeading("top", 80);
    placeHeading("uniao", 600);
    render(<StudyBar title="T" items={items} />);
    flushFrames();

    // The title is the active outline entry, but the bar says "overview".
    expect(screen.getByText("Visão geral")).toBeInTheDocument();

    placeHeading("top", -700);
    placeHeading("uniao", 40);
    scroll();
    expect(screen.getByText("União")).toBeInTheDocument();
    expect(screen.queryByText("Visão geral")).not.toBeInTheDocument();
  });
});
