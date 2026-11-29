"use client";

import { ArrowRight, BookOpenCheck, Sparkles } from "lucide-react";
import Link from "next/link";

import { ProgressBar } from "./progress-bar";
import { useProgress } from "../hooks/use-progress";
import { countCompleted } from "../lib/progress-store";

import type { ProgressModule } from "../progress.types";

/**
 * Home card that greets a returning student with the page they left off at
 * and their overall progress; a first-time visitor gets the first module.
 * Both states share one footprint, so nothing shifts once storage is read.
 */
export function ResumeStudy({
  modules,
  start,
}: {
  modules: ProgressModule[];
  /** Where a first-time visitor should begin. */
  start: { href: string; title: string };
}) {
  const { progress, hydrated } = useProgress();
  const allHrefs = modules.flatMap((module) => module.pageHrefs);
  const done = hydrated ? countCompleted(progress, allHrefs) : 0;
  const last = hydrated ? progress.last : null;

  const target = last ?? { href: start.href, title: start.title, module: undefined };
  const label = last ? "Continue de onde parou" : "Primeira vez por aqui?";
  const Icon = last ? BookOpenCheck : Sparkles;

  return (
    <Link
      href={target.href}
      className="group border-border bg-background/85 hover:border-accent/50 shadow-soft rounded-card flex w-full max-w-md items-center gap-4 border p-4 text-left backdrop-blur-sm transition-colors"
    >
      <span className="bg-accent-soft text-accent rounded-control flex h-11 w-11 shrink-0 items-center justify-center">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="text-muted block text-xs font-medium">{label}</span>
        <span className="text-foreground group-hover:text-accent block truncate font-semibold transition-colors">
          {last ? target.title : `Comece por ${start.title}`}
        </span>
        <span className="mt-2 flex items-center gap-2.5">
          <ProgressBar value={done} total={allHrefs.length} className="flex-1" />
          <span className="text-muted shrink-0 text-xs tabular-nums">
            {done}/{allHrefs.length} tópicos
          </span>
        </span>
      </span>
      <ArrowRight
        className="text-muted group-hover:text-accent h-4 w-4 shrink-0 transition-[color,translate] group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}
