import { fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { KeyboardPageNav } from "../keyboard-page-nav";

const { pushMock } = vi.hoisted(() => ({ pushMock: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: pushMock }) }));

describe("KeyboardPageNav", () => {
  beforeEach(() => pushMock.mockClear());

  it("turns pages with the arrow keys", () => {
    render(<KeyboardPageNav prevHref="/docs/a" nextHref="/docs/c" />);

    fireEvent.keyDown(document.body, { key: "ArrowRight" });
    fireEvent.keyDown(document.body, { key: "ArrowLeft" });

    expect(pushMock.mock.calls).toEqual([["/docs/c"], ["/docs/a"]]);
  });

  it("ignores modified keys, typing and missing neighbors", () => {
    render(
      <>
        <KeyboardPageNav nextHref="/docs/c" />
        <input aria-label="nota" />
      </>,
    );

    fireEvent.keyDown(document.body, { key: "ArrowRight", altKey: true });
    fireEvent.keyDown(document.querySelector("input")!, { key: "ArrowRight" });
    fireEvent.keyDown(document.body, { key: "ArrowLeft" });

    expect(pushMock).not.toHaveBeenCalled();
  });
});
