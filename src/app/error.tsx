"use client";

import { RefreshCw } from "lucide-react";
import { useEffect } from "react";

import { CtaButton } from "@/shared/components/cta-link";
import { FunctionCurves } from "@/shared/components/function-curves";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="relative isolate flex flex-1 flex-col items-center justify-center overflow-hidden px-6 py-24 text-center">
      <FunctionCurves fade="center" />
      <p className="from-accent to-accent-bright bg-linear-to-br bg-clip-text text-7xl font-semibold tracking-tighter text-transparent">
        Ops
      </p>
      <h1 className="text-foreground mt-4 text-3xl font-medium tracking-[-0.02em]">
        Algo deu errado
      </h1>
      <p className="text-muted mt-2 max-w-md">
        Ocorreu um erro inesperado ao carregar este conteúdo. Tente novamente ou volte mais tarde.
      </p>
      {error.digest && <p className="text-muted mt-2 font-mono text-xs">Código: {error.digest}</p>}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <CtaButton onClick={() => unstable_retry()}>
          <RefreshCw className="h-4 w-4" />
          Tentar novamente
        </CtaButton>
      </div>
    </main>
  );
}
