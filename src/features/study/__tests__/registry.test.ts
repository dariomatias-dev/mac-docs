import { describe, expect, it, vi } from "vitest";

import { mdxComponents } from "../registry";

type Loader = () => Promise<unknown>;

// next/dynamic only runs its loader when the component first renders, so
// capture each loader and call it directly: a renamed export would make the
// `.then((m) => m.X)` step resolve to undefined and break the page at runtime.
const loaders = vi.hoisted(() => [] as Loader[]);

vi.mock("next/dynamic", () => ({
  default: (loader: Loader) => {
    loaders.push(loader);
    const Placeholder = () => null;
    return Placeholder;
  },
}));

describe("mdxComponents", () => {
  it("maps every MDX tag used by content to a defined component", () => {
    const expectedTags = [
      "Callout",
      "ClassSchedule",
      "Facts",
      "Collapsible",
      "Exercise",
      "Answer",
      "Marker",
      "Quiz",
      "Option",
      "Alternatives",
      "Alternative",
      "Badge",
      "PixelGrid",
      "Proof",
      "Question",
      "RegionDiagram",
      "ScatterGraph",
      "Resolution",
      "StepByStep",
      "Step",
      "YouTube",
      "SetCalculator",
      "MatrixCalculator",
      "BooleanMatrixCalculator",
      "MatrixExercise",
      "BooleanMatrixExercise",
    ];

    for (const tag of expectedTags) {
      expect(mdxComponents).toHaveProperty(tag);
      expect(mdxComponents[tag as keyof typeof mdxComponents]).toBeDefined();
    }

    expect(Object.keys(mdxComponents)).toHaveLength(expectedTags.length);
  });

  it("registers one lazy loader per code-split component", () => {
    expect(loaders).toHaveLength(10);
  });

  it("resolves every lazy loader to a component function", async () => {
    const components = await Promise.all(loaders.map((load) => load()));

    for (const component of components) {
      expect(component).toBeTypeOf("function");
    }
  });
});
