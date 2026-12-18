import type { ComponentType } from "react";
import { HicksLawHero } from "#/features/markdown/components/custom-components/hicks-law/HicksLawHero";
import type { PostHeroId } from "#/shared/constant/post-heroes";

const POST_HEROES: Record<PostHeroId, ComponentType> = {
  "hicks-law": HicksLawHero,
};

/** frontmatter의 hero로 고른 제목 영역 비주얼을 그린다. */
export function PostHero({ id }: { id: PostHeroId }) {
  const Hero = POST_HEROES[id];
  return <Hero />;
}
