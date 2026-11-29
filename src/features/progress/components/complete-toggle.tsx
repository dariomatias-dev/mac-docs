"use client";

import { Check, CircleDashed } from "lucide-react";

import { cn } from "@/shared/lib/cn";

import { useProgress } from "../hooks/use-progress";

/**
 * Marks the current page as studied. The compact variant sits in the page
 * header; the full one closes the page, right above the next-page link.
 */
export function CompleteToggle({
  href,
  variant = "compact",
}: {
  href: string;
  variant?: "compact" | "full";
}) {
  const { isCompleted, toggle, hydrated } = useProgress();
  const done = hydrated && isCompleted(href);

  if (variant === "full") {
    return (
      <div
        className={cn(
          "rounded-card flex flex-col gap-4 border p-5 transition-colors sm:flex-row sm:items-center sm:justify-between",
          done ? "border-success/40 bg-success-soft" : "border-border bg-surface",
        )}
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors",
              done
                ? "bg-success text-success-foreground"
                : "bg-background text-muted border-border border",
            )}
          >
            {done ? <Check className="h-4.5 w-4.5" /> : <CircleDashed className="h-4.5 w-4.5" />}
          </span>
          <div>
            <p className="text-foreground font-semibold">
              {done ? "Tópico estudado" : "Terminou este tópico?"}
            </p>
            <p className="text-muted mt-0.5 text-sm">
              {done
                ? "Ele aparece marcado na barra lateral e conta no progresso do módulo."
                : "Marque como estudado para acompanhar seu progresso no módulo."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => toggle(href)}
          aria-pressed={done}
          className={cn(
            "rounded-control inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-2 px-4 text-sm font-semibold transition-[background-color,color,transform] active:scale-[0.98]",
            done
              ? "bg-background text-foreground border-border hover:bg-surface-2 border"
              : "border-success/40 bg-success-soft text-success-dark dark:text-success hover:border-success border",
          )}
        >
          {done ? "Desmarcar" : "Marcar como estudado"}
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(href)}
      aria-pressed={done}
      className={cn(
        "rounded-control inline-flex h-8 cursor-pointer items-center gap-1.5 border px-2.5 text-xs font-medium transition-colors",
        done
          ? "border-success/40 bg-success-soft text-success-dark dark:text-success"
          : "border-border text-muted-2 hover:bg-surface-2 hover:text-foreground",
      )}
    >
      {done ? (
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <CircleDashed className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      {done ? "Estudado" : "Marcar como estudado"}
    </button>
  );
}
