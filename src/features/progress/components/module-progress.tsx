"use client";

import { Check } from "lucide-react";

import { cn } from "@/shared/lib/cn";

import { ProgressBar } from "./progress-bar";
import { useProgress } from "../hooks/use-progress";
import { countCompleted } from "../lib/progress-store";

/**
 * "3 de 7 tópicos estudados" with a meter, for the top of a module page.
 * Before hydration it shows zero, the same footprint as the real value.
 */
export function ModuleProgress({
  pageHrefs,
  className,
}: {
  pageHrefs: string[];
  className?: string;
}) {
  const { progress, hydrated } = useProgress();
  if (pageHrefs.length === 0) return null;

  const done = hydrated ? countCompleted(progress, pageHrefs) : 0;
  const total = pageHrefs.length;

  return (
    <div className={cn("flex min-w-44 items-center gap-3", className)}>
      <ProgressBar value={done} total={total} className="w-24 flex-1 sm:flex-none" />
      <span className="text-muted text-xs font-medium tabular-nums">
        {done} de {total} estudados
      </span>
    </div>
  );
}

/** Compact "2/5" count for a module card; nothing until something is studied. */
export function ModuleProgressCount({ pageHrefs }: { pageHrefs: string[] }) {
  const { progress, hydrated } = useProgress();
  const done = hydrated ? countCompleted(progress, pageHrefs) : 0;
  if (done === 0) return null;
  const complete = done === pageHrefs.length;

  return (
    <span
      className={cn(
        "rounded-chip inline-flex items-center gap-1 px-1.5 py-0.5 text-[0.6875rem] font-semibold tabular-nums",
        complete
          ? "bg-success-soft text-success-dark dark:text-success"
          : "bg-accent-soft text-accent",
      )}
    >
      {complete && <Check className="h-3 w-3" aria-hidden="true" />}
      {done}/{pageHrefs.length}
      <span className="sr-only"> estudados</span>
    </span>
  );
}

/** Small check shown next to a studied page in lists and the sidebar. */
export function CompletionMark({ href, className }: { href: string; className?: string }) {
  const { isCompleted, hydrated } = useProgress();
  if (!hydrated || !isCompleted(href)) return null;

  return (
    <span
      className={cn(
        "bg-success text-success-foreground inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full",
        className,
      )}
    >
      <Check className="h-2.5 w-2.5" strokeWidth={3} aria-hidden="true" />
      <span className="sr-only">Estudado</span>
    </span>
  );
}
