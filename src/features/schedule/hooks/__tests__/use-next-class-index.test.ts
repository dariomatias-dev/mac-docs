import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { getNextClassIndex } from "../../lib/schedule";
import { useNextClassIndex } from "../use-next-class-index";

describe("useNextClassIndex", () => {
  it("returns the next class index on the client", () => {
    const { result } = renderHook(() => useNextClassIndex());

    expect(result.current).toBe(getNextClassIndex());
  });

  it("is unknown on the server, before the visitor's clock is readable", () => {
    function Probe() {
      return String(useNextClassIndex());
    }

    expect(renderToString(createElement(Probe))).toBe("undefined");
  });
});
