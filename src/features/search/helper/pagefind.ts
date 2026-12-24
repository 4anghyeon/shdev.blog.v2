import { once } from "es-toolkit";

export interface PagefindResult {
  url: string;
  excerpt: string;
  meta: {
    title: string;
    image?: string;
  };
}

/** 검색 라이브러리를 처음 호출할 때 한 번만 불러온다. 불러오지 못하면 `null`. */
export const loadPagefind = once(async () => {
  try {
    const pagefindPath = `${window.location.origin}/pagefind/pagefind.js`;
    return await import(/* @vite-ignore */ pagefindPath);
  } catch (error) {
    console.error("Pagefind 초기화 실패:", error);
    return null;
  }
});
