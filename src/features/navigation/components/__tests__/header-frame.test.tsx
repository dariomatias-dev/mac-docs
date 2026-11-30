import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { HeaderFrame } from "../header-frame";

let pending: FrameRequestCallback[] = [];

function scrollTo(y: number) {
  vi.stubGlobal("scrollY", y);
  window.dispatchEvent(new Event("scroll"));
  act(() => {
    const callbacks = pending;
    pending = [];
    for (const cb of callbacks) cb(0);
  });
}

describe("HeaderFrame", () => {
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
    vi.stubGlobal("scrollY", 0);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stays transparent at the top of the page", () => {
    render(<HeaderFrame>Menu</HeaderFrame>);
    scrollTo(0);

    const header = screen.getByRole("banner");
    expect(header).toHaveTextContent("Menu");
    expect(header).not.toHaveAttribute("data-scrolled");
    expect(header).toHaveClass("bg-transparent");
  });

  it("switches to a solid surface once the page scrolls under it", () => {
    render(<HeaderFrame>Menu</HeaderFrame>);
    scrollTo(40);

    const header = screen.getByRole("banner");
    expect(header).toHaveAttribute("data-scrolled", "true");
    expect(header).toHaveClass("backdrop-blur-md");

    scrollTo(4);
    expect(header).not.toHaveAttribute("data-scrolled");
  });
});
