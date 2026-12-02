import katex from "katex";
import {
  ArrowRight,
  Calculator,
  CalendarRange,
  Check,
  ClipboardCheck,
  Dices,
  GitPullRequest,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import {
  ContributorCard,
  MONITORS,
  getGithubAvatarUrl,
  githubHandle,
} from "@/features/contributors";
import { getSidebarTree, type SidebarGroup } from "@/features/navigation";
import { ModuleProgressCount, ResumeStudy } from "@/features/progress";
import { NextClassBadge, UpcomingClasses } from "@/features/schedule";
import { Callout, Option, Quiz } from "@/features/study";
import { CtaLink } from "@/shared/components/cta-link";
import { FunctionCurves } from "@/shared/components/function-curves";
import { REPO_URL } from "@/shared/lib/repo";

import { getHomeModules, getInteractiveTools, getMaterialStats } from "./home-data";

import type { ReactNode } from "react";

// Rendered on the server so the home page ships no KaTeX JavaScript.
function tex(expr: string, displayMode = true) {
  return { __html: katex.renderToString(expr, { displayMode, throwOnError: false }) };
}

/** One signature formula per study module, keyed by the module's folder name. */
const MODULE_FORMULAS: Record<string, string> = {
  matrizes: String.raw`\begin{bmatrix} a_{11} & a_{12} \\ a_{21} & a_{22} \end{bmatrix}`,
  conjuntos: String.raw`A \cap B`,
  relacoes: String.raw`R \subseteq A \times B`,
  funcoes: String.raw`f\colon A \to B`,
  "tecnicas-de-demonstracao": String.raw`p \Rightarrow q`,
};

/** Formulas that scroll past in the ribbon under the hero. */
const RIBBON = [
  String.raw`A \cup B = \{x \mid x \in A \lor x \in B\}`,
  String.raw`(AB)^T = B^T A^T`,
  String.raw`|A \times B| = |A| \cdot |B|`,
  String.raw`\forall y \in B,\ \exists x \in A \mid f(x) = y`,
  String.raw`\neg(p \land q) \equiv \neg p \lor \neg q`,
  String.raw`\overline{A \cap B} = \overline{A} \cup \overline{B}`,
  String.raw`f^{-1}(f(x)) = x`,
  String.raw`\sum_{i=1}^{n} i = \frac{n(n+1)}{2}`,
].map((expr) => tex(expr, false));

const SURJECTIVE = tex(String.raw`\forall y \in B,\ \exists x \in A \mid y = f(x)`);

const TOPIC_PARTS = [
  "Definições destacadas, com a notação formal",
  "Exemplos resolvidos passo a passo",
  "Quizzes e exercícios com a resposta para conferir",
];

const SECTION_EYEBROW = "text-accent text-sm font-semibold";
const SECTION_TITLE =
  "text-foreground mt-3 text-[2.25rem] leading-[1.05] font-medium tracking-[-0.02em] sm:text-[3.25rem]";
const SECTION_LEAD = "text-muted mt-5 max-w-[56ch] text-lg leading-relaxed";

const folderOf = (group: SidebarGroup) => group.slug[group.slug.length - 1];

function countLabel(group: SidebarGroup) {
  const count = group.pages.length + group.groups.length;
  // Groups like Avaliações hold semesters (subgroups), not topic pages.
  const [one, many] = group.pages.length > 0 ? ["tópico", "tópicos"] : ["semestre", "semestres"];
  return count > 0 ? `${count} ${count === 1 ? one : many}` : null;
}

function ResourceTile({ group, Icon }: { group: SidebarGroup; Icon: LucideIcon }) {
  return (
    <div className="group border-border bg-background hover:border-accent/40 hover:shadow-lift rounded-card relative flex flex-col border p-7 transition-[border-color,box-shadow]">
      <span className="bg-accent-soft text-accent rounded-control flex h-10 w-10 items-center justify-center">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-lg font-semibold tracking-[-0.02em]">
        <Link
          href={group.href}
          className="text-foreground group-hover:text-accent after:rounded-card transition-colors after:absolute after:inset-0"
        >
          {group.title}
        </Link>
      </h3>
      {group.description && (
        <p className="text-muted mt-1.5 text-sm leading-relaxed">{group.description}</p>
      )}
      <div className="text-muted mt-auto flex items-center justify-between pt-6 text-sm">
        <span>{countLabel(group)}</span>
        <ArrowRight
          aria-hidden="true"
          className="group-hover:text-accent h-4 w-4 transition-[color,translate] group-hover:translate-x-0.5"
        />
      </div>
    </div>
  );
}

/** Keycap for the bento visuals. */
function Key({ children, wide = false }: { children: string; wide?: boolean }) {
  return (
    <span
      className={`border-border-strong bg-background text-foreground rounded-control inline-flex h-12 items-center justify-center border border-b-4 font-mono text-lg font-medium ${
        wide ? "px-4" : "w-12"
      }`}
    >
      {children}
    </span>
  );
}

function BentoTile({
  title,
  description,
  className = "",
  children,
}: {
  title: string;
  description: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <li
      className={`border-border bg-background rounded-card flex flex-col overflow-hidden border ${className}`}
    >
      <div
        aria-hidden="true"
        className="bg-surface-2/60 border-border flex min-h-44 flex-1 items-center justify-center border-b p-6"
      >
        {children}
      </div>
      <div className="p-6">
        <h3 className="text-foreground font-semibold tracking-[-0.015em]">{title}</h3>
        <p className="text-muted mt-1.5 text-sm leading-relaxed">{description}</p>
      </div>
    </li>
  );
}

export default function Home() {
  const groups = getSidebarTree().flatMap((course) => course.groups);
  const modules = getHomeModules().filter((mod) => mod.folder in MODULE_FORMULAS);
  const plan = groups.find((group) => folderOf(group) === "plano-de-disciplina");
  const assessments = groups.find((group) => folderOf(group) === "avaliacoes");
  const countByHref = new Map(groups.map((group) => [group.href, countLabel(group)]));
  const stats = getMaterialStats();
  const tools = getInteractiveTools();
  const firstModule = modules[0];

  return (
    <main className="flex-1 overflow-x-clip">
      {/* Hero: pulled up under the transparent header so its backdrop
          starts at the top of the window. */}
      <section className="relative isolate -mt-16 flex min-h-svh flex-col pt-16">
        <FunctionCurves />
        <div
          aria-hidden="true"
          className="h-184[radial-gradient(50%_60%_at_50%_0%,var(--accent-soft),transparent_75%)] pointer-events-none absolute inset-x-0 top-0 -z-10"
        />
        <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 pt-12 text-center sm:pt-16">
          <p className={SECTION_EYEBROW}>IFPB · Matemática Aplicada à Computação</p>
          <h1 className="text-foreground mx-auto mt-5 max-w-5xl text-[2.75rem] leading-none font-medium tracking-[-0.03em] sm:text-[4.75rem] lg:text-[6rem]">
            Matemática discreta,{" "}
            <span className="sm:block">
              do conceito{" "}
              <span className="whitespace-nowrap">
                à <span className="text-accent italic">prova</span>.
              </span>
            </span>
          </h1>
          <p className="text-muted mx-auto mt-8 max-w-[46ch] text-lg leading-relaxed sm:text-xl">
            Teoria, exemplos resolvidos e exercícios interativos da disciplina, na ordem das aulas.
            Estude no seu ritmo e acompanhe o que você domina.
          </p>
          <div className="mt-10 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center [&>a]:justify-center">
            <CtaLink href="/docs/matematica-discreta/matrizes">
              Começar agora
              <ArrowRight className="h-4 w-4" />
            </CtaLink>
            <CtaLink href="/docs/matematica-discreta" variant="secondary">
              Ver todos os tópicos
            </CtaLink>
          </div>
          <div className="mt-8 flex justify-center">
            <NextClassBadge />
          </div>
        </div>

        <dl className="border-border mx-auto mt-16 grid w-full max-w-5xl grid-cols-2 gap-y-8 border-t px-6 pt-10 pb-12 sm:grid-cols-4 sm:pb-16">
          {[
            { label: "módulos", value: stats.modules },
            { label: "tópicos", value: stats.topics },
            { label: "exercícios propostos", value: stats.exercises },
            { label: "provas e listas resolvidas", value: stats.assessments },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col-reverse items-center text-center">
              <dt className="text-muted mt-1 text-sm">{label}</dt>
              <dd className="text-foreground font-display text-5xl font-medium tabular-nums">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Formula ribbon */}
      <div
        aria-hidden="true"
        className="border-border bg-surface overflow-hidden border-y mask-[linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] py-5"
      >
        <div className="animate-marquee text-muted-2 flex w-max gap-16 text-xl">
          {[...RIBBON, ...RIBBON].map((html, i) => (
            <span key={i} className="shrink-0" dangerouslySetInnerHTML={html} />
          ))}
        </div>
      </div>

      {/* Learning path */}
      <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className={SECTION_EYEBROW}>A trilha</p>
            <h2 className={SECTION_TITLE}>Um módulo de cada vez.</h2>
          </div>
          <div className="lg:col-span-6 lg:col-start-7 lg:pt-10">
            <p className="text-muted text-lg leading-relaxed">
              Os módulos seguem a ordem das aulas: cada um constrói a base do próximo, das matrizes
              às técnicas de demonstração.
            </p>
            <Link
              href="/docs/matematica-discreta"
              className="text-accent mt-5 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
            >
              Ver o sumário completo
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {firstModule && (
              <div className="mt-8">
                <ResumeStudy
                  modules={modules}
                  start={{ href: firstModule.href, title: firstModule.title }}
                />
              </div>
            )}
          </div>
        </div>

        <ol aria-label="Módulos" className="border-border mt-14 border-t">
          {modules.map((mod, i) => (
            <li
              key={mod.href}
              className="group border-border hover:bg-surface relative grid grid-cols-[3rem_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b px-2 py-7 transition-colors sm:grid-cols-[5rem_minmax(0,1fr)_14rem_2rem] sm:px-4 lg:grid-cols-[6rem_minmax(0,1fr)_16rem_10rem_2rem]"
            >
              <span className="text-muted group-hover:text-accent font-display text-3xl font-medium tabular-nums transition-colors sm:text-5xl">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                {/* The title link stretches over the whole row. */}
                <Link
                  href={mod.href}
                  className="text-foreground group-hover:text-accent font-display text-2xl font-medium tracking-[-0.015em] transition-colors after:absolute after:inset-0 sm:text-3xl"
                >
                  {mod.title}
                </Link>
                {mod.description && (
                  <p className="text-muted mt-1 text-sm leading-snug sm:text-base">
                    {mod.description}
                  </p>
                )}
              </div>
              <div
                aria-hidden="true"
                className="katex-left text-foreground hidden overflow-hidden text-xl sm:block [&_.katex-display]:m-0"
                dangerouslySetInnerHTML={tex(MODULE_FORMULAS[mod.folder])}
              />
              <p className="text-muted hidden items-center gap-2 text-sm lg:flex">
                {countByHref.get(mod.href)}
                <ModuleProgressCount pageHrefs={mod.pageHrefs} />
              </p>
              <ArrowRight
                aria-hidden="true"
                className="text-muted group-hover:text-accent h-5 w-5 justify-self-end transition-[color,translate] group-hover:translate-x-1"
              />
            </li>
          ))}
        </ol>
      </section>

      {/* Try it */}
      <section className="border-border bg-surface border-y">
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-6 py-24 sm:py-32 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className={SECTION_EYEBROW}>Experimente</p>
            <h2 className={SECTION_TITLE}>Leia, teste e confira na mesma página.</h2>
            <p className={SECTION_LEAD}>
              Cada tópico junta a definição, exemplos resolvidos e exercícios com resposta. Os
              blocos ao lado são os mesmos das páginas de conteúdo: responda o quiz.
            </p>
            <ul className="mt-8 space-y-3">
              {TOPIC_PARTS.map((part) => (
                <li key={part} className="text-muted-2 flex items-center gap-3">
                  <span className="bg-accent-soft text-accent flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                    <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                  </span>
                  {part}
                </li>
              ))}
            </ul>
            <Link
              href="/docs/matematica-discreta/funcoes/sobrejetora"
              className="text-accent mt-8 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
            >
              Abrir a página completa
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="[&>div]:shadow-soft flex flex-col gap-4 lg:col-span-7 [&>div]:my-0">
            <Callout type="definition" title="Definição: função sobrejetora">
              <p>
                Uma função <em>f</em> de <em>A</em> em <em>B</em> é sobrejetora quando todo elemento
                do contradomínio é atingido por algum elemento do domínio:
              </p>
              <div
                className="not-prose -my-1 overflow-x-auto"
                dangerouslySetInnerHTML={SURJECTIVE}
              />
            </Callout>
            <Quiz
              question="Toda função injetora é também sobrejetora?"
              explanation="São propriedades independentes: uma função pode ser injetora sem ser sobrejetora. Quando é as duas ao mesmo tempo, é bijetora."
            >
              <Option>Sim, sempre</Option>
              <Option correct>Não necessariamente</Option>
            </Quiz>
          </div>
        </div>
      </section>

      {/* Study features */}
      <section>
        <div className="mx-auto max-w-7xl px-6 py-24 sm:py-32">
          <p className={SECTION_EYEBROW}>Feito para estudar</p>
          <h2 className={SECTION_TITLE}>Tudo o que ajuda a organizar o estudo.</h2>
          <p className={SECTION_LEAD}>
            Sem cadastro: progresso e anotações ficam salvos neste navegador.
          </p>

          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            <BentoTile
              className="sm:col-span-2 lg:col-span-4"
              title="Marque o que estudou"
              description="Cada tópico tem um botão de estudado; a barra lateral e a página inicial mostram o avanço de cada módulo."
            >
              <div className="w-full max-w-sm space-y-2">
                {["Definição de função", "Função injetora", "Função sobrejetora"].map(
                  (topic, i) => (
                    <div
                      key={topic}
                      className="border-border bg-background rounded-control flex items-center gap-3 border px-3.5 py-2.5 text-sm"
                    >
                      <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full ${
                          i < 2
                            ? "bg-success text-success-foreground"
                            : "border-border-strong border border-dashed"
                        }`}
                      >
                        {i < 2 && <Check className="h-3 w-3" strokeWidth={3} />}
                      </span>
                      <span className={i < 2 ? "text-foreground" : "text-muted"}>{topic}</span>
                    </div>
                  ),
                )}
                <div className="flex items-center gap-3 pt-2">
                  <div className="bg-border h-1.5 flex-1 overflow-hidden rounded-full">
                    <div className="bg-accent h-full w-2/3 rounded-full" />
                  </div>
                  <span className="text-muted text-xs tabular-nums">2 de 3</span>
                </div>
              </div>
            </BentoTile>

            <BentoTile
              className="lg:col-span-2"
              title="Busca em todo o material"
              description="Ctrl K abre a busca de qualquer página, com resultados por seção."
            >
              <div className="flex items-center gap-2">
                <Key wide>Ctrl</Key>
                <span className="text-muted">+</span>
                <Key>K</Key>
              </div>
            </BentoTile>

            <BentoTile
              className="lg:col-span-2"
              title="Anotações por página"
              description="Dúvidas e lembretes salvos ao lado do conteúdo, com exportação."
            >
              <div className="bg-background border-border rounded-control w-full max-w-60 -rotate-2 border p-4 text-sm shadow-[0_8px_24px_-12px_hsl(var(--shadow-color)/0.3)]">
                <p className="text-foreground font-medium">Revisar antes da prova</p>
                <p className="text-muted mt-1 leading-snug">
                  Bijetora = injetora + sobrejetora. Ver exercício 4.
                </p>
              </div>
            </BentoTile>

            <BentoTile
              className="lg:col-span-2"
              title="Copiar para IA"
              description="Leve uma página, seção ou exercício em Markdown para um assistente."
            >
              <pre className="bg-background border-border text-muted-2 rounded-control w-full max-w-64 overflow-hidden border p-4 font-mono text-xs leading-relaxed">
                <span className="text-accent">## Função sobrejetora</span>
                {"\n\n"}Todo $y \in B$ tem{"\n"}pré-imagem em $A$…
              </pre>
            </BentoTile>

            <BentoTile
              className="lg:col-span-2"
              title="Navegue pelo teclado"
              description="As setas ← e → passam para o tópico anterior ou o próximo."
            >
              <div className="flex items-center gap-2">
                <Key>←</Key>
                <Key>→</Key>
              </div>
            </BentoTile>

            {tools.length > 0 && (
              <li className="border-border bg-background rounded-card border p-6 sm:col-span-2 lg:col-span-6 lg:p-8">
                <h3 className="text-foreground font-semibold tracking-[-0.015em]">
                  Ferramentas interativas
                </h3>
                <p className="text-muted mt-1.5 max-w-[60ch] text-sm leading-relaxed">
                  Calculadoras e questões geradas na hora, dentro das páginas de conteúdo, para
                  testar cada operação com os seus próprios números.
                </p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  {tools.map((tool) => (
                    <li key={tool.tag}>
                      <Link
                        href={tool.href}
                        className="border-border hover:border-accent/50 hover:bg-accent-soft rounded-control flex h-full flex-col gap-3 border p-4 transition-colors"
                      >
                        {tool.kind === "calculator" ? (
                          <Calculator className="text-accent h-5 w-5" aria-hidden="true" />
                        ) : (
                          <Dices className="text-accent h-5 w-5" aria-hidden="true" />
                        )}
                        <span className="text-foreground text-sm font-semibold">{tool.title}</span>
                        <span className="text-muted mt-auto text-xs">Em {tool.pageTitle}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            )}
          </ul>
        </div>
      </section>

      {/* Semester */}
      <section className="border-border mx-auto max-w-7xl border-t px-6 py-24 sm:py-32">
        <p className={SECTION_EYEBROW}>Seu semestre</p>
        <h2 className={SECTION_TITLE}>Aulas, provas e listas em um único lugar.</h2>
        <p className={SECTION_LEAD}>
          Acompanhe o cronograma das aulas e pratique com provas e listas resolvidas de semestres
          anteriores.
        </p>
        <div className="mt-14 grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
          <div className="lg:col-span-2 lg:row-span-2">
            <UpcomingClasses />
          </div>
          {plan && <ResourceTile group={plan} Icon={CalendarRange} />}
          {assessments && <ResourceTile group={assessments} Icon={ClipboardCheck} />}
        </div>
      </section>

      {/* Community */}
      <section className="border-border border-t">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 sm:py-32 lg:grid-cols-2 lg:gap-20">
          <div>
            <p className={SECTION_EYEBROW}>Monitoria</p>
            <h2 className={SECTION_TITLE}>Dúvidas? Fale com a monitoria.</h2>
            <p className={SECTION_LEAD}>
              Os monitores da disciplina ajudam com o conteúdo, as listas e a preparação para as
              provas.
            </p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {MONITORS.map((monitor) => (
                <ContributorCard
                  key={monitor.githubUrl ?? monitor.name}
                  name={monitor.name}
                  subtitle={githubHandle(monitor.githubUrl) ?? monitor.role}
                  href={monitor.githubUrl}
                  avatarUrl={getGithubAvatarUrl(monitor.githubUrl)}
                />
              ))}
            </div>
            <Link
              href="/contribuidores"
              className="text-accent-dark dark:text-accent mt-6 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
            >
              Conhecer toda a equipe
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="border-border bg-surface rounded-card flex flex-col border p-8 sm:p-10">
            <span className="bg-background text-accent border-border rounded-control flex h-11 w-11 items-center justify-center border">
              <GitPullRequest className="h-5 w-5" aria-hidden="true" />
            </span>
            <h2 className="text-foreground mt-6 text-3xl leading-tight font-medium tracking-[-0.02em]">
              Material aberto, feito pela turma.
            </h2>
            <p className="text-muted mt-4 leading-relaxed">
              Viu um erro? Qualquer estudante pode corrigir uma conta, melhorar uma explicação ou
              apenas avisar pelo formulário. O endereço de cada página é o mesmo caminho dentro da
              pasta{" "}
              <code className="bg-background rounded-chip px-1.5 py-0.5 font-mono text-[0.85em]">
                content/
              </code>
              , e a equipe revisa cada mudança antes de publicar.
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-3 pt-8">
              <CtaLink href={REPO_URL} target="_blank" rel="noreferrer">
                Abrir o repositório
              </CtaLink>
              <CtaLink
                href={`${REPO_URL}/issues/new?template=content_issue.yml`}
                target="_blank"
                rel="noreferrer"
                variant="secondary"
              >
                Reportar um erro
              </CtaLink>
            </div>
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="bg-foreground text-background dark:bg-surface-2 dark:text-foreground dark:border-border relative isolate overflow-hidden dark:border-t">
        <FunctionCurves fade="center" />
        <div className="mx-auto max-w-7xl px-6 py-24 text-center sm:py-32">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_90%_at_50%_0%,color-mix(in_oklab,var(--accent-bright)_30%,transparent),transparent_70%)]"
          />
          <h2 className="mx-auto max-w-3xl text-[2.25rem] leading-[1.05] font-medium tracking-[-0.02em] sm:text-[3.5rem]">
            A próxima prova começa no <span className="italic">primeiro tópico</span>.
          </h2>
          <p className="mx-auto mt-5 max-w-[46ch] text-lg leading-relaxed opacity-75">
            Abra o primeiro módulo e marque seu progresso conforme avança.
          </p>
          {firstModule && (
            <Link
              href={firstModule.href}
              className="bg-background text-foreground hover:bg-surface-2 dark:bg-accent dark:text-accent-foreground dark:hover:bg-accent-bright rounded-control mt-10 inline-flex h-12 items-center gap-2 px-6 text-sm font-semibold transition-[background-color,transform] active:scale-[0.98]"
            >
              Estudar {firstModule.title}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
