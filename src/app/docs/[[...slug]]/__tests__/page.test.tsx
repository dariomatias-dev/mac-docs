import { describe, expect, it, vi } from "vitest";

import { getAllSlugs, getDocBySlug } from "@/features/content";
import { Breadcrumbs } from "@/features/navigation";
import { StudyBar } from "@/features/toc";

import { MODULE_TOPICS_ID } from "../build-doc-view";
import DocPage, { generateMetadata, generateStaticParams } from "../page";

import type { ReactElement } from "react";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));

type AnyElement = ReactElement<Record<string, unknown>>;

// Flatten a rendered element tree into a list of nodes for prop/text lookups.
function flatten(node: unknown, acc: AnyElement[] = []): AnyElement[] {
  if (Array.isArray(node)) {
    for (const child of node) flatten(child, acc);
    return acc;
  }
  if (!node || typeof node !== "object") return acc;
  const el = node as AnyElement;
  acc.push(el);
  if (el.props.children) flatten(el.props.children, acc);
  return acc;
}

async function renderDocPage(slug: string[]) {
  const ui = await DocPage({ params: Promise.resolve({ slug }) });
  return flatten(ui);
}

describe("DocPage", () => {
  it("renders the resolved doc with its title, breadcrumb, edit link and prev/next nav", async () => {
    const slug = ["matematica-discreta", "matrizes", "operacoes"];
    const doc = getDocBySlug(slug)!;
    const nodes = await renderDocPage(slug);

    const h1 = nodes.find((n) => n.type === "h1");
    expect(h1?.props.children).toBe(doc.frontmatter.title);

    // EditPageLink points at the resolved doc's source file.
    const edit = nodes.find((n) => n.props.filePath);
    expect(edit?.props.filePath).toBe(doc.filePath);

    // Breadcrumb trail reaches the course, prev/next nav wires a following page.
    const breadcrumb = nodes.find((n) => n.type === Breadcrumbs);
    const items = breadcrumb?.props.items as { title: string }[];
    expect(items[0].title).toBe("Matemática Discreta");

    const nav = nodes.find((n) => "prev" in n.props && "next" in n.props);
    const next = nav?.props.next as { href: string } | null;
    expect(next?.href).toBe("/docs/matematica-discreta/matrizes/determinantes");
  });

  it("calls notFound for an unknown slug", async () => {
    await expect(renderDocPage(["nao", "existe"])).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("lists the module topics on a module index page, without a studied toggle", async () => {
    const nodes = await renderDocPage(["matematica-discreta", "matrizes"]);

    const topicsSection = nodes.find((n) => n.props["aria-labelledby"] === MODULE_TOPICS_ID);
    expect(topicsSection).toBeDefined();

    const topicLinks = nodes
      .filter((n) => typeof n.props.href === "string")
      .map((n) => n.props.href);
    expect(topicLinks).toContain("/docs/matematica-discreta/matrizes/operacoes");
    expect(topicLinks).toContain("/docs/matematica-discreta/matrizes/determinantes");

    // A module's own index tracks module progress, not a single page.
    const studyBar = nodes.find((n) => n.type === StudyBar);
    expect(studyBar?.props.actions).toBeUndefined();
    const labels = nodes.flatMap((n) => [n.props.children].flat());
    expect(labels).toContain("Visão geral do módulo");
  });

  it("marks a topic page as trackable", async () => {
    const nodes = await renderDocPage(["matematica-discreta", "matrizes", "operacoes"]);

    const studyBar = nodes.find((n) => n.type === StudyBar);
    expect(studyBar?.props.actions).toBeDefined();
    expect(nodes.find((n) => n.props["aria-labelledby"] === MODULE_TOPICS_ID)).toBeUndefined();
  });

  it("calls notFound when no slug resolves to a root page", async () => {
    await expect(DocPage({ params: Promise.resolve({}) })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

describe("generateStaticParams", () => {
  it("produces one param entry per known slug", () => {
    const params = generateStaticParams();
    expect(params).toEqual(getAllSlugs().map((slug) => ({ slug })));
  });
});

describe("generateMetadata", () => {
  it("builds title, description and OG/Twitter metadata for a known slug", async () => {
    const slug = ["matematica-discreta", "matrizes", "operacoes"];
    const doc = getDocBySlug(slug)!;

    const metadata = await generateMetadata({ params: Promise.resolve({ slug }) });

    expect(metadata.title).toBe(doc.frontmatter.title);
    expect(metadata.description).toBe(doc.frontmatter.description);
    expect(metadata.alternates).toEqual({ canonical: doc.url });
    expect(metadata.openGraph?.title).toBe(doc.frontmatter.title);
    expect(metadata.twitter).toMatchObject({ card: "summary_large_image" });
  });

  it("returns empty metadata for an unknown slug", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: ["nao", "existe"] }),
    });
    expect(metadata).toEqual({});
  });

  it("returns empty metadata when the slug is missing", async () => {
    expect(await generateMetadata({ params: Promise.resolve({}) })).toEqual({});
  });
});
