import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";

import { CompletionMark, ModuleProgress, ModuleProgressCount } from "../components/module-progress";
import { ProgressBar } from "../components/progress-bar";
import { PROGRESS_STORAGE_KEY } from "../lib/progress-store";

function seed(completed: string[]) {
  localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ completed, last: null }));
}

const hrefs = ["/docs/a", "/docs/b", "/docs/c"];

describe("ModuleProgress", () => {
  beforeEach(() => localStorage.clear());

  it("counts the studied pages of the module", () => {
    seed(["/docs/a", "/docs/c", "/docs/outro"]);
    render(<ModuleProgress pageHrefs={hrefs} />);

    expect(screen.getByText("2 de 3 estudados")).toBeInTheDocument();
  });

  it("renders nothing for a module without pages", () => {
    const { container } = render(<ModuleProgress pageHrefs={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows zero on the server, before stored progress is readable", () => {
    seed(hrefs);
    const html = renderToString(<ModuleProgress pageHrefs={hrefs} />);

    expect(html).toContain("0<!-- --> de <!-- -->3<!-- --> estudados");
  });
});

describe("ModuleProgressCount", () => {
  beforeEach(() => localStorage.clear());

  it("renders nothing until a page is studied", () => {
    const { container } = render(<ModuleProgressCount pageHrefs={hrefs} />);

    expect(container).toBeEmptyDOMElement();
  });

  it("shows a partial count without the check", () => {
    seed(["/docs/b"]);
    const { container } = render(<ModuleProgressCount pageHrefs={hrefs} />);

    expect(container).toHaveTextContent("1/3 estudados");
    expect(container.querySelector("svg")).toBeNull();
  });

  it("adds the check once every page is studied", () => {
    seed(hrefs);
    const { container } = render(<ModuleProgressCount pageHrefs={hrefs} />);

    expect(container).toHaveTextContent("3/3 estudados");
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("renders nothing on the server", () => {
    seed(hrefs);

    expect(renderToString(<ModuleProgressCount pageHrefs={hrefs} />)).toBe("");
  });
});

describe("CompletionMark", () => {
  beforeEach(() => localStorage.clear());

  it("marks only studied pages", () => {
    seed(["/docs/a"]);
    render(
      <>
        <CompletionMark href="/docs/a" />
        <CompletionMark href="/docs/b" />
      </>,
    );

    expect(screen.getAllByText("Estudado")).toHaveLength(1);
  });

  it("renders nothing on the server", () => {
    seed(["/docs/a"]);

    expect(renderToString(<CompletionMark href="/docs/a" />)).toBe("");
  });
});

describe("ProgressBar", () => {
  function fill(container: HTMLElement) {
    return container.querySelector<HTMLElement>("[aria-hidden] > div")!;
  }

  it("scales the fill to the share done", () => {
    const { container } = render(<ProgressBar value={1} total={4} />);

    expect(fill(container).style.scale).toBe("0.25 1");
    expect(fill(container)).toHaveClass("bg-accent");
  });

  it("turns to the success color when complete and clamps overflow", () => {
    const { container } = render(<ProgressBar value={5} total={4} />);

    expect(fill(container).style.scale).toBe("1 1");
    expect(fill(container)).toHaveClass("bg-success");
  });

  it("stays empty when there is nothing to count", () => {
    const { container } = render(<ProgressBar value={0} total={0} />);

    expect(fill(container).style.scale).toBe("0 1");
  });
});
