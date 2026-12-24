import { describe, expect, it } from "vitest";
import {
  fitPostImageSize,
  resolvePostImageSrc,
} from "#/features/markdown/utils/post-image";

describe("resolvePostImageSrc", () => {
  it("상대 경로는 글의 이미지 폴더로 바꾼다", () => {
    expect(resolvePostImageSrc("folder/a.png", "my-post")).toBe(
      "/images/posts/my-post/a.png",
    );
  });

  it.each([
    "/images/a.png",
    "https://example.com/a.png",
  ])("%s는 그대로 둔다", (src) => {
    expect(resolvePostImageSrc(src, "my-post")).toBe(src);
  });
});

describe("fitPostImageSize", () => {
  it("높이가 넘치면 비율을 지키며 줄인다", () => {
    expect(fitPostImageSize(1600, 800)).toEqual({ width: 800, height: 400 });
  });

  it("작은 이미지는 키우지 않는다", () => {
    expect(fitPostImageSize(120, 90)).toEqual({ width: 120, height: 90 });
  });
});
