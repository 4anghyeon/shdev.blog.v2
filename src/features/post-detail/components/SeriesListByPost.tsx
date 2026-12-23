import { isNil } from "es-toolkit";
import { SeriesPostList } from "#/features/series/components/SeriesPostList";
import { getPostsBySeries } from "#/features/series/helper";
import { SERIES_ITEMS, type SeriesKey } from "#/shared/constant/series-itmes";
import { cn } from "#/shared/lib/tailwind";

interface SeriesListProps {
  slug: string;
  series?: SeriesKey;
  className?: string;
}

export function SeriesListByPost({ slug, series, className }: SeriesListProps) {
  if (isNil(series)) {
    return null;
  }

  const postsBySeries = getPostsBySeries();
  const seriesPosts = postsBySeries[series];

  if (isNil(seriesPosts)) {
    return null;
  }

  const seriesMeta = SERIES_ITEMS.find((item) => item.id === series);
  const imageUrl = seriesMeta?.image;
  const title = seriesMeta?.title;
  const description = seriesMeta?.desc;

  return (
    <div
      className={cn(
        "relative isolate grid grid-cols-1 gap-y-6 overflow-hidden rounded-xs border border-line-subtle p-5",
        className,
      )}
    >
      <SeriesLandscape />
      <div className="flex items-center gap-x-4">
        <img
          className="size-16 shrink-0 rounded-full border border-line object-cover"
          src={imageUrl}
          alt={`${title} cover`}
        />
        <div className="flex flex-col gap-y-1">
          <h2 className="font-semibold text-ink-strong text-lg">{title}</h2>
          <p className="text-ink-muted text-sm">{description}</p>
        </div>
      </div>
      <SeriesPostList posts={seriesPosts} currentSlug={slug} />
    </div>
  );
}

/** 카드 아래쪽에 옅게 깔리는 산 능선 */
function SeriesLandscape() {
  return (
    <div
      aria-hidden="true"
      className="mask-[linear-gradient(to_bottom,transparent,black_65%)] absolute inset-x-0 bottom-0 -z-1 h-32 bg-[url(/images/about-landscape-hero.webp)] bg-position-[78%_88%] bg-size-[max(170%,600px)_auto] bg-no-repeat opacity-80 dark:bg-[url(/images/about-landscape-hero-dark.webp)] dark:opacity-50"
    />
  );
}
