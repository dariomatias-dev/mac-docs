"use client";

import { useEffect } from "react";

import { useProgress } from "../hooks/use-progress";

/** Remembers this page as the last one studied. Renders nothing. */
export function VisitTracker({
  href,
  title,
  module,
}: {
  href: string;
  title: string;
  module?: string;
}) {
  const { recordVisit } = useProgress();

  useEffect(() => {
    recordVisit({ href, title, module });
  }, [href, title, module, recordVisit]);

  return null;
}
