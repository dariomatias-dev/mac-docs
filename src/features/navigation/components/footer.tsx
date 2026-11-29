import Link from "next/link";

import { REPO_URL } from "@/shared/lib/repo";

import { Logo } from "./logo";

const COLUMNS: { title: string; links: { href: string; label: string; external?: boolean }[] }[] = [
  {
    title: "Material",
    links: [
      { href: "/docs/matematica-discreta", label: "Sumário" },
      { href: "/docs/matematica-discreta/plano-de-disciplina", label: "Plano de disciplina" },
      { href: "/docs/matematica-discreta/avaliacoes", label: "Provas e listas" },
    ],
  },
  {
    title: "Estudo",
    links: [
      { href: "/docs/matematica-discreta/matrizes", label: "Começar a estudar" },
      { href: "/anotacoes", label: "Minhas anotações" },
    ],
  },
  {
    title: "Projeto",
    links: [
      { href: "/contribuidores", label: "Contribuidores" },
      { href: REPO_URL, label: "Repositório no GitHub", external: true },
      {
        href: `${REPO_URL}/issues/new?template=content_issue.yml`,
        label: "Reportar um erro",
        external: true,
      },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-border bg-surface border-t print:hidden">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-6 py-12 sm:grid-cols-3 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] md:py-14">
        <div className="col-span-2 sm:col-span-3 md:col-span-1">
          <Logo />
          <p className="text-muted mt-4 max-w-[34ch] text-sm leading-relaxed">
            Material aberto de Matemática Aplicada à Computação do IFPB, escrito e revisado pela
            turma.
          </p>
        </div>
        {COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="text-foreground text-sm font-semibold">{column.title}</p>
            <ul className="mt-3 space-y-2 md:mt-4 md:space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="text-muted hover:text-foreground text-sm transition-colors"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-muted hover:text-foreground text-sm transition-colors"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-border border-t">
        <div className="text-muted mx-auto flex max-w-7xl flex-col items-center gap-1.5 px-6 py-5 text-center text-xs sm:flex-row sm:justify-between sm:text-left">
          <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
            <span>mac-docs © {new Date().getFullYear()}</span>
            <span aria-hidden="true" className="text-border-strong">
              ·
            </span>
            <span>Distribuído sob licença MIT</span>
          </p>
          <p>
            Desenvolvido por{" "}
            <a
              href="https://github.com/dariomatias-dev"
              target="_blank"
              rel="noreferrer"
              className="text-foreground hover:text-accent font-medium transition-colors"
            >
              dariomatias-dev
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
