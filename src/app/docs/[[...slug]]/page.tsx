import { ArrowRight, Flag } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Annotations } from "@/features/annotations";
import {
  CopyButtons,
  MathCopy,
  MdxRenderer,
  PageMeta,
  ReadingProgress,
  getAllSlugs,
  getDocBySlug,
} from "@/features/content";
import {
  Breadcrumbs,
  EditPageLink,
  KeyboardPageNav,
  PrevNextNav,
  type LessonContext,
} from "@/features/navigation";
import {
  CompleteToggle,
  CompletionMark,
  ModuleProgress,
  ResumeReading,
  VisitTracker,
} from "@/features/progress";
import { mdxComponents } from "@/features/study";
import { MobileToc, StudyBar, TableOfContents } from "@/features/toc";
import { FunctionCurves } from "@/shared/components/function-curves";
import { getGitDates } from "@/shared/lib/git-dates";
import { jsonLd } from "@/shared/lib/json-ld";
import { getReportIssueUrl } from "@/shared/lib/repo";
import { SITE_NAME, SITE_URL } from "@/shared/lib/site";

import { MODULE_TOPICS_ID, buildDocView } from "./build-doc-view";

import type { Metadata } from "next";

export const dynamicParams = false;

function lessonPositionLabel({ module, position }: LessonContext) {
  if (!position) return module.number !== null ? "Visão geral do módulo" : null;
  const { index, total, groupTitle, nested } = position;
  return nested ? `${groupTitle}: ${index} de ${total}` : `Tópico ${index} de ${total}`;
}

export function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

type DocPageProps = {
  params: Promise<{ slug?: string[] }>;
};

export async function generateMetadata({ params }: DocPageProps): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDocBySlug(slug ?? []);
  if (!doc) return {};

  const url = doc.url;
  const ogImage = `/og?${new URLSearchParams({
    title: doc.frontmatter.title,
    description: doc.frontmatter.description ?? "",
  }).toString()}`;
  const dates = getGitDates(doc.filePath);

  return {
    title: doc.frontmatter.title,
    description: doc.frontmatter.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      locale: "pt_BR",
      url,
      title: doc.frontmatter.title,
      description: doc.frontmatter.description,
      publishedTime: dates?.created.toISOString(),
      modifiedTime: dates?.modified.toISOString(),
      images: [{ url: ogImage, width: 1200, height: 630, alt: doc.frontmatter.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: doc.frontmatter.title,
      description: doc.frontmatter.description,
      images: [ogImage],
    },
  };
}

export default async function DocPage({ params }: DocPageProps) {
  const { slug } = await params;
  const doc = getDocBySlug(slug ?? []);
  if (!doc) notFound();

  const {
    breadcrumb,
    toc,
    prev,
    next,
    lesson,
    modulePageHrefs,
    moduleTopics,
    minutes,
    pageText,
    sectionText,
    prerequisites,
    tocLabel,
  } = buildDocView(doc);
  const slugPath = doc.slug.join("/");
  // Pages listed under a group (topics, exams) can be marked as studied;
  // a group's own index page instead shows how far the module has come.
  const trackable = lesson?.position != null;

  const courseHref = `/docs/${doc.slug[0]}`;
  const breadcrumbItems = [
    { title: "Início", href: "/" },
    ...breadcrumb.map((crumb) => ({ title: crumb.title, href: crumb.href ?? courseHref })),
    { title: doc.frontmatter.title, href: doc.url },
  ];

  return (
    // Reading column and table of contents form one block, centered in
    // whatever space the sidebar leaves; the article takes every pixel the
    // fixed-width outline does not, up to a comfortable measure.
    <div className="relative isolate w-full px-5 pt-10 pb-28 sm:px-8 md:pt-12 lg:px-10 xl:grid xl:grid-cols-[minmax(0,1fr)_13rem] xl:gap-10 2xl:grid-cols-[minmax(0,1fr)_15rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "BreadcrumbList",
                itemListElement: breadcrumbItems.map((item, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: item.title,
                  item: `${SITE_URL}${item.href}`,
                })),
              },
              {
                "@type": "WebPage",
                name: doc.frontmatter.title,
                description: doc.frontmatter.description,
                url: `${SITE_URL}${doc.url}`,
                inLanguage: "pt-BR",
                isPartOf: { "@type": "WebSite", url: SITE_URL },
              },
            ],
          }),
        }}
      />
      <FunctionCurves tone="subtle" className="h-80" />
      <ReadingProgress />
      <VisitTracker
        href={doc.url}
        title={doc.frontmatter.title}
        module={lesson && lesson.module.href !== doc.url ? lesson.module.title : undefined}
      />
      <article className="mx-auto w-full max-w-[68rem] min-w-0">
        <StudyBar
          title={doc.frontmatter.title}
          items={toc}
          actions={trackable ? <CompleteToggle href={doc.url} /> : undefined}
          next={next && { href: next.href, title: next.title }}
        />
        <header className="mb-12">
          <Breadcrumbs items={breadcrumb} />
          <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
            {lesson && (lesson.module.number !== null || lesson.position) && (
              <p className="text-muted flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium">
                {lesson.module.number !== null && (
                  <span className="text-accent font-semibold">
                    Módulo {String(lesson.module.number).padStart(2, "0")}
                  </span>
                )}
                {lesson.module.number !== null && lessonPositionLabel(lesson) && (
                  <span aria-hidden="true" className="bg-border-strong h-1 w-1 rounded-full" />
                )}
                {lessonPositionLabel(lesson)}
              </p>
            )}
            {modulePageHrefs.length > 0 && (
              <div className="print:hidden">
                <ModuleProgress pageHrefs={modulePageHrefs} />
              </div>
            )}
          </div>
          <h1
            id="top"
            className="text-foreground mt-3 scroll-mt-20 text-[2.5rem] leading-[1.08] font-medium tracking-[-0.02em] sm:text-[3.25rem] md:scroll-mt-8"
          >
            {doc.frontmatter.title}
          </h1>
          {doc.frontmatter.description && (
            <p className="text-muted mt-4 max-w-[60ch] text-lg leading-relaxed text-pretty sm:text-xl">
              {doc.frontmatter.description}
            </p>
          )}
          <div className="border-border mt-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-y py-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <PageMeta minutes={minutes} prerequisites={prerequisites} />
            </div>
            <div className="flex flex-wrap items-center gap-2 print:hidden">
              {trackable && <CompleteToggle href={doc.url} />}
              <CopyButtons pageText={pageText} sectionText={sectionText} />
            </div>
          </div>
        </header>
        <div className="print:hidden">
          <MobileToc items={toc} label={tocLabel} />
        </div>
        <div className="prose doc-prose max-w-none">
          <MdxRenderer
            source={doc.content}
            components={mdxComponents}
            page={{ title: doc.frontmatter.title }}
          />
          <MathCopy />
        </div>
        {moduleTopics.length > 0 && (
          <section aria-labelledby={MODULE_TOPICS_ID} className="mt-16">
            <h2
              id={MODULE_TOPICS_ID}
              className="text-foreground scroll-mt-20 text-3xl font-medium tracking-[-0.015em] md:scroll-mt-8"
            >
              Tópicos deste módulo
            </h2>
            <ol className="mt-6 grid gap-3 sm:grid-cols-2">
              {moduleTopics.map((topic, i) => (
                <li
                  key={topic.href}
                  className="group border-border bg-background hover:border-accent/40 hover:shadow-soft rounded-card relative flex gap-4 border p-5 transition-[border-color,box-shadow]"
                >
                  <span
                    aria-hidden="true"
                    className="bg-accent-soft text-accent rounded-chip flex h-7 w-7 shrink-0 items-center justify-center font-mono text-xs font-semibold"
                  >
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <Link
                        href={topic.href}
                        className="text-foreground group-hover:text-accent after:rounded-card font-semibold transition-colors after:absolute after:inset-0"
                      >
                        {topic.title}
                      </Link>
                      <CompletionMark href={topic.href} />
                    </span>
                    {topic.description && (
                      <p className="text-muted mt-1 text-sm leading-relaxed">{topic.description}</p>
                    )}
                  </div>
                  <ArrowRight
                    aria-hidden="true"
                    className="text-muted group-hover:text-accent mt-1 h-4 w-4 shrink-0 transition-[color,translate] group-hover:translate-x-0.5"
                  />
                </li>
              ))}
            </ol>
          </section>
        )}
        <footer className="mt-20 space-y-8 print:hidden">
          {trackable && <CompleteToggle href={doc.url} variant="full" />}
          <PrevNextNav prev={prev} next={next} />
          <KeyboardPageNav prevHref={prev?.href} nextHref={next?.href} />
          <div className="border-border flex flex-col gap-3 border-t pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
            <p className="text-muted">
              Encontrou um erro nesta página?{" "}
              <a
                href={getReportIssueUrl(`${SITE_URL}${doc.url}`, doc.frontmatter.title)}
                target="_blank"
                rel="noreferrer"
                className="text-accent inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline"
              >
                <Flag className="h-3.5 w-3.5" aria-hidden="true" />
                Reportar um problema
              </a>
            </p>
            <EditPageLink filePath={doc.filePath} />
          </div>
        </footer>
      </article>

      <aside className="hidden xl:block print:hidden">
        <div className="sticky top-12">
          <TableOfContents items={toc} label={tocLabel} />
        </div>
      </aside>

      <ResumeReading key={doc.url} href={doc.url} />
      <Annotations key={slugPath} slug={slugPath} />
    </div>
  );
}
