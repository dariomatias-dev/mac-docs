import { cn } from "@/shared/lib/cn";

const WIDTH = 1440;
const HEIGHT = 640;

/** Samples y = f(x) across the canvas into an SVG path. */
function plot(f: (x: number) => number, from = 0, to = WIDTH, step = 8) {
  const points: string[] = [];
  for (let x = from; x <= to; x += step) {
    points.push(`${points.length === 0 ? "M" : "L"}${x} ${f(x).toFixed(1)}`);
  }
  return points.join(" ");
}

// Computed once at module load; the shapes are fixed, only the color and
// fade change per use.
const CURVES = {
  sine: plot((x) => 250 + 70 * Math.sin(x / 115)),
  parabola: plot((x) => 640 - ((x - 1060) / 34) ** 2, 760, 1360),
  exponential: plot((x) => 610 - Math.exp((x - 60) / 140), 0, 760),
  hyperbola: plot((x) => 90 + 46000 / (x - 1500 + 1700), 0, WIDTH),
};

/**
 * Decorative backdrop of thin function curves (a sine, a parabola, an
 * exponential, a hyperbola), sketched without axes. Place it inside a
 * `relative isolate` container; it fills it behind the content. The curves
 * follow the text color, with one traced in the accent color.
 */
export function FunctionCurves({
  fade = "top",
  tone = "default",
  className,
}: {
  /** Where the curves stay visible before fading out. */
  fade?: "top" | "center" | "right";
  /** "subtle" for backdrops behind reading content. */
  tone?: "default" | "subtle";
  className?: string;
}) {
  const ink = tone === "subtle" ? 0.06 : 0.1;
  return (
    <svg
      aria-hidden="true"
      data-fade={fade}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMin slice"
      fill="none"
      strokeLinecap="round"
      className={cn(
        "function-curves pointer-events-none absolute inset-0 -z-10 h-full w-full",
        className,
      )}
    >
      <g stroke="currentColor" strokeOpacity={ink} strokeWidth="1.25">
        <path d={CURVES.parabola} />
        <path d={CURVES.exponential} />
        <path d={CURVES.hyperbola} strokeDasharray="3 7" />
      </g>
      <path d={CURVES.sine} className="stroke-accent" strokeOpacity={ink * 2} strokeWidth="1.5" />
    </svg>
  );
}
