import { describe, expect, it } from "vitest";

import { formatClassDate, formatShortClassDate } from "../format";

describe("class date formatting", () => {
  it("formats the full class date in Portuguese", () => {
    expect(formatClassDate("2026-08-04")).toBe("terça-feira, 4 de agosto");
  });

  it("formats the short date with the localized abbreviated month", () => {
    expect(formatShortClassDate("2026-08-04")).toBe("4 de ago.");
  });

  it("treats the ISO date as a local calendar date across year boundaries", () => {
    expect(formatClassDate("2026-12-31")).toBe("quinta-feira, 31 de dezembro");
    expect(formatShortClassDate("2027-01-01")).toBe("1 de jan.");
  });
});
