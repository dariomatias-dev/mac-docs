import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ResumeReading } from "../components/resume-reading";
import { getPosition, readRawPositions, savePosition } from "../lib/reading-position";

let pending: FrameRequestCallback[] = [];

function flushFrames() {
  act(() => {
    const callbacks = pending;
    pending = [];
    for (const cb of callbacks) cb(0);
  });
}

function scrollTo(y: number) {
  vi.stubGlobal("scrollY", y);
  window.dispatchEvent(new Event("scroll"));
  flushFrames();
}

function setDocumentSize(scrollHeight: number, clientHeight: number) {
  const doc = document.documentElement;
  Object.defineProperty(doc, "scrollHeight", { configurable: true, value: scrollHeight });
  Object.defineProperty(doc, "clientHeight", { configurable: true, value: clientHeight });
}

/** Mounts `.doc-prose` headings at the given viewport tops. */
function placeHeadings(headings: { id: string; text: string; top: number }[]) {
  const prose = document.createElement("div");
  prose.className = "doc-prose";
  for (const { id, text, top } of headings) {
    const el = document.createElement("h2");
    el.id = id;
    el.textContent = text;
    el.getBoundingClientRect = () => ({ top }) as DOMRect;
    prose.append(el);
  }
  document.body.append(prose);
}

function stored(href: string) {
  return getPosition(readRawPositions(), href);
}

const saved = { headingId: "venn", headingText: "Diagrama de Venn", ratio: 0.4, at: 1 };

describe("ResumeReading", () => {
  beforeEach(() => {
    localStorage.clear();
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
    setDocumentSize(3000, 1000);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    history.replaceState(null, "", window.location.pathname);
    document.body.innerHTML = "";
  });

  describe("offer", () => {
    it("stays hidden on a first visit", () => {
      render(<ResumeReading href="/docs/a" />);
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("offers the section where the last visit stopped and can be dismissed", async () => {
      savePosition("/docs/a", saved);
      const user = userEvent.setup();
      render(<ResumeReading href="/docs/a" />);

      expect(screen.getByRole("status")).toHaveTextContent("Você parou em Diagrama de Venn");
      await user.click(screen.getByRole("button", { name: "Dispensar" }));
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("falls back to the scroll share when no heading was passed", () => {
      savePosition("/docs/a", { ...saved, headingId: null, headingText: null, ratio: 0.37 });
      render(<ResumeReading href="/docs/a" />);

      expect(screen.getByRole("status")).toHaveTextContent("Você parou em 37% da página");
    });

    it.each([
      ["barely started", 0.05],
      ["already finished", 0.97],
    ])("stays hidden when the last visit %s", (_, ratio) => {
      savePosition("/docs/a", { ...saved, ratio });
      render(<ResumeReading href="/docs/a" />);

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("stays hidden when the URL already targets a section", () => {
      savePosition("/docs/a", saved);
      history.replaceState(null, "", "#outra-secao");
      render(<ResumeReading href="/docs/a" />);

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("ignores positions saved for other pages", () => {
      savePosition("/docs/b", saved);
      render(<ResumeReading href="/docs/a" />);

      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  describe("resume", () => {
    it("scrolls to the saved heading when it still exists", async () => {
      placeHeadings([{ id: "venn", text: "Diagrama de Venn", top: 900 }]);
      const scrollIntoView = vi.fn();
      document.getElementById("venn")!.scrollIntoView = scrollIntoView;
      const windowScroll = vi.fn();
      vi.stubGlobal("scrollTo", windowScroll);
      savePosition("/docs/a", saved);
      const user = userEvent.setup();
      render(<ResumeReading href="/docs/a" />);

      await user.click(screen.getByRole("button", { name: "Continuar" }));

      expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
      expect(windowScroll).not.toHaveBeenCalled();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("scrolls to the saved share when the heading is gone", async () => {
      const windowScroll = vi.fn();
      vi.stubGlobal("scrollTo", windowScroll);
      savePosition("/docs/a", { ...saved, ratio: 0.5 });
      const user = userEvent.setup();
      render(<ResumeReading href="/docs/a" />);

      await user.click(screen.getByRole("button", { name: "Continuar" }));

      // 0.5 of (3000 scrollHeight - 1000 clientHeight).
      expect(windowScroll).toHaveBeenCalledWith({ top: 1000 });
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });
  });

  describe("tracking", () => {
    it("saves the heading under the reading line when the page unmounts", () => {
      placeHeadings([
        { id: "intro", text: "Introdução", top: -400 },
        { id: "uniao", text: "  União  ", top: 80 },
        { id: "fim", text: "Fim", top: 600 },
      ]);
      const { unmount } = render(<ResumeReading href="/docs/a" />);
      flushFrames();

      scrollTo(300);
      unmount();

      expect(stored("/docs/a")).toMatchObject({
        headingId: "uniao",
        headingText: "União",
        ratio: 0.15,
      });
    });

    it("saves on pagehide too", () => {
      render(<ResumeReading href="/docs/a" />);
      flushFrames();

      scrollTo(200);
      window.dispatchEvent(new Event("pagehide"));

      expect(stored("/docs/a")).toMatchObject({ headingId: null, headingText: null, ratio: 0.1 });
    });

    it("keeps the previous position when the reader never scrolled", () => {
      savePosition("/docs/a", saved);
      const { unmount } = render(<ResumeReading href="/docs/a" />);
      flushFrames();

      // A scroll event without movement (e.g. resize) is not reading.
      scrollTo(0);
      unmount();

      expect(stored("/docs/a")).toEqual(saved);
    });

    it("hides the offer once the reader scrolls far on their own", () => {
      savePosition("/docs/a", saved);
      render(<ResumeReading href="/docs/a" />);
      flushFrames();

      scrollTo(200);
      expect(screen.getByRole("status")).toBeInTheDocument();

      scrollTo(500);
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    });

    it("records a zero share on pages that don't scroll", () => {
      setDocumentSize(1000, 1000);
      const { unmount } = render(<ResumeReading href="/docs/a" />);
      flushFrames();

      scrollTo(50);
      unmount();

      expect(stored("/docs/a")?.ratio).toBe(0);
    });

    it("caps the share at 1 when the scroll overshoots", () => {
      const { unmount } = render(<ResumeReading href="/docs/a" />);
      flushFrames();

      scrollTo(2500);
      unmount();

      expect(stored("/docs/a")?.ratio).toBe(1);
    });
  });
});
