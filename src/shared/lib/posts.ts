import type { PostSummary } from "#/shared/schema/blog-post";
import summaries from "../../../.content-collections/posts/summaries.json";

/** 본문을 뺀 모든 글의 정보. 본문은 `loadPostBody`로 글마다 따로 불러온다. */
export const postSummaries = summaries as PostSummary[];
