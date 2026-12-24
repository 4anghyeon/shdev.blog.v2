import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { defineCollection, defineConfig } from "@content-collections/core";
import matter from "gray-matter";
import { z } from "zod";
import { fetchOpenGraph } from "#/features/markdown/utils/open-graph";
import {
  type MarkdownResult,
  renderMarkdown,
} from "#/features/markdown/utils/render-markdown";
import { localeHelper } from "#/shared/helper/locale";
import { blogPostSchema, type PostSummary } from "#/shared/schema/blog-post";
import relatedPostsData from "./.cache/related-posts/related-posts.gen.json";

const relatedPosts = z
  .record(
    z.string(),
    z.record(
      z.string(),
      z.array(z.object({ slug: z.string(), score: z.number() })),
    ),
  )
  .parse(relatedPostsData);

const extractFrontMatter = (content: string) => {
  const { data, content: body, excerpt } = matter(content, { excerpt: true });
  return { data, body, excerpt: excerpt || "" };
};

const renderedPosts = new Map<
  string,
  { body: string; result: Promise<MarkdownResult> }
>();

/** 글 본문을 HTML로 변환한다. 글 하나만 저장해도 모든 글의 변환이 다시 실행되므로, 본문이 그대로면 이전 결과를 다시 쓴다. */
const renderPost = (body: string, slug: string) => {
  const rendered = renderedPosts.get(slug);
  if (rendered?.body === body) return rendered.result;

  const result = renderMarkdown(body, slug);
  renderedPosts.set(slug, { body, result });
  return result;
};

const POST_DATA_DIRECTORY = path.resolve(".content-collections/posts");

/** 내용이 달라졌을 때만 파일을 쓴다. 그대로인 파일까지 다시 쓰면 개발 서버가 모두 바뀐 것으로 보고 화면을 갱신한다. */
const writeFileIfChanged = async (filePath: string, content: string) => {
  const current = await readFile(filePath, "utf8").catch(() => null);
  if (current !== content) await writeFile(filePath, content);
};

/** 목록 화면이 본문까지 내려받지 않도록, 글 정보는 한 파일에 모으고 본문은 글마다 나눠 저장한다. */
const writeSummariesAndBodies = async (
  documents: (PostSummary & MarkdownResult)[],
) => {
  const bodyDirectory = path.join(POST_DATA_DIRECTORY, "bodies");
  await mkdir(bodyDirectory, { recursive: true });

  const summaries = documents.map(
    (post): PostSummary => ({
      slug: post.slug,
      title: post.title,
      description: post.description,
      published: post.published,
      updated: post.updated,
      tags: post.tags,
      series: post.series,
      hero: post.hero,
      relatedSlugs: post.relatedSlugs,
    }),
  );

  await Promise.all([
    writeFileIfChanged(
      path.join(POST_DATA_DIRECTORY, "summaries.json"),
      JSON.stringify(summaries),
    ),
    ...documents.map(({ slug, markup, headings, references }) =>
      writeFileIfChanged(
        path.join(bodyDirectory, `${slug}.json`),
        JSON.stringify({ markup, headings, references }),
      ),
    ),
  ]);
};

const posts = defineCollection({
  name: "posts",
  directory: "./posts",
  include: "**/*.mdx",
  schema: blogPostSchema,
  transform: async ({ content, ...post }) => {
    const frontMatter = extractFrontMatter(content);
    const headerImageMatch = content.match(/!\[([^\]]*)\]\(([^)\s]+)/);
    const headerImage = headerImageMatch ? headerImageMatch[2] : undefined;
    const slug = localeHelper.removeLocaleFromPath(post._meta.path);
    const {
      markup,
      headings,
      references: extractedReferences,
    } = await renderPost(frontMatter.body, slug);
    const references = await Promise.all(
      extractedReferences.map(async (reference) => {
        if (!reference.url) return reference;
        const openGraph = await fetchOpenGraph(reference.url);
        return {
          ...reference,
          ...(openGraph
            ? {
                ogTitle: openGraph.title,
                ogDescription: openGraph.description,
                ogImage: openGraph.image,
              }
            : {}),
        };
      }),
    );

    return {
      ...post,
      slug,
      excerpt: frontMatter.excerpt,
      headerImage,
      content: frontMatter.body,
      markup,
      headings,
      references,
      relatedSlugs: (relatedPosts[post._meta.directory]?.[slug] ?? []).map(
        (related) => related.slug,
      ),
    };
  },
  onSuccess: (documents) => writeSummariesAndBodies(documents),
});

export default defineConfig({
  content: [posts],
});
