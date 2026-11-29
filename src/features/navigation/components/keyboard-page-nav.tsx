"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** True when a key press belongs to something the reader is typing in or operating. */
function isInteractiveTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    target.closest("input, textarea, select, button, [role='dialog'], [role='slider']") !== null
  );
}

/**
 * Moves to the previous/next page with the ← and → keys, the way an e-book
 * turns pages. Ignored while typing, inside dialogs and with any modifier,
 * so browser shortcuts and form controls keep their own behavior.
 */
export function KeyboardPageNav({ prevHref, nextHref }: { prevHref?: string; nextHref?: string }) {
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.shiftKey || isInteractiveTarget(event.target)) return;
      const href =
        event.key === "ArrowLeft" ? prevHref : event.key === "ArrowRight" ? nextHref : undefined;
      if (!href) return;
      event.preventDefault();
      router.push(href);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [prevHref, nextHref, router]);

  return null;
}
