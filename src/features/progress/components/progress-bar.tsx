import { cn } from "@/shared/lib/cn";

/** Thin horizontal meter. Decorative: callers state the numbers in text. */
export function ProgressBar({
  value,
  total,
  className,
}: {
  value: number;
  total: number;
  className?: string;
}) {
  const ratio = total > 0 ? Math.min(1, value / total) : 0;
  return (
    <div
      aria-hidden="true"
      className={cn("bg-surface-2 h-1.5 overflow-hidden rounded-full", className)}
    >
      <div
        className={cn(
          "h-full origin-left rounded-full transition-[scale,background-color] duration-500 ease-out",
          ratio === 1 ? "bg-success" : "bg-accent",
        )}
        style={{ scale: `${ratio} 1` }}
      />
    </div>
  );
}
