import type { MarkdownResult } from "#/features/markdown/utils/render-markdown";

const BODY_DIRECTORY = "/.content-collections/posts/bodies";

const bodyLoaders = import.meta.glob<MarkdownResult>(
  "/.content-collections/posts/bodies/*.json",
  { import: "default" },
);

/** 글 한 편의 본문 HTML, 제목 목록, 참고 자료를 불러온다. 없는 글이면 `undefined`. */
export const loadPostBody = async (slug: string) =>
  bodyLoaders[`${BODY_DIRECTORY}/${slug}.json`]?.();
