/** localStorage key with the last reading position of each page. */
export const READING_POSITION_KEY = "reading-position:v1";

/** Only this many pages are remembered; the oldest drop off first. */
const MAX_PAGES = 60;

export type ReadingPosition = {
  /** Id of the last heading above the reading line, if any. */
  headingId: string | null;
  headingText: string | null;
  /** Scroll position as a share of the scrollable height, 0..1. */
  ratio: number;
  at: number;
};

type PositionMap = Record<string, ReadingPosition>;

function parseMap(raw: string | null): PositionMap {
  if (!raw) return {};
  try {
    const data = JSON.parse(raw) as unknown;
    return typeof data === "object" && data !== null && !Array.isArray(data)
      ? (data as PositionMap)
      : {};
  } catch {
    return {};
  }
}

export function readRawPositions(): string | null {
  try {
    return localStorage.getItem(READING_POSITION_KEY);
  } catch {
    return null;
  }
}

export function getPosition(raw: string | null, href: string): ReadingPosition | null {
  const position = parseMap(raw)[href];
  if (!position || typeof position.ratio !== "number") return null;
  return position;
}

export function savePosition(href: string, position: ReadingPosition) {
  const map = parseMap(readRawPositions());
  map[href] = position;
  const kept = Object.entries(map)
    .sort(([, a], [, b]) => b.at - a.at)
    .slice(0, MAX_PAGES);
  try {
    localStorage.setItem(READING_POSITION_KEY, JSON.stringify(Object.fromEntries(kept)));
  } catch {
    // Storage full or blocked: resuming is a convenience, so just skip it.
  }
}

/** A position worth offering back: past the intro and not at the very end. */
export function isResumable(position: ReadingPosition | null): position is ReadingPosition {
  return position !== null && position.ratio > 0.08 && position.ratio < 0.95;
}
