/** 글 frontmatter의 hero로 고를 수 있는 제목 영역 비주얼 이름 */
export const POST_HERO_IDS = ["hicks-law"] as const;

export type PostHeroId = (typeof POST_HERO_IDS)[number];
