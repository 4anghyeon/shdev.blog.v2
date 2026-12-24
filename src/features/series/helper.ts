import { groupBy } from "es-toolkit/array";
import { postSummaries } from "#/shared/lib/posts";

export const getPostsBySeries = () => {
  const allPostWithSeries = postSummaries.filter((post) => post.series);
  return groupBy(allPostWithSeries, (post) => post.series ?? "");
};
