import path from "node:path";
import type { Element, Root } from "hast";
import { imageSizeFromFile } from "image-size/fromFile";
import { visit } from "unist-util-visit";
import { resolvePostImageSrc } from "#/features/markdown/utils/post-image";

interface RehypeImageSizeOptions {
  slug: string;
}

/** 본문 이미지 태그에 원본 파일의 가로세로 크기를 넣는다. 외부 이미지와 크기를 직접 적은 이미지는 그대로 둔다. */
export const rehypeImageSize =
  ({ slug }: RehypeImageSizeOptions) =>
  async (tree: Root) => {
    const images: Element[] = [];
    visit(tree, "element", (node) => {
      if (node.tagName === "img") images.push(node);
    });

    await Promise.all(
      images.map(async ({ properties }) => {
        if (properties.width || properties.height) return;

        const src = resolvePostImageSrc(String(properties.src ?? ""), slug);
        if (src.startsWith("http")) return;

        const filePath = path.join("public", decodeURIComponent(src));
        try {
          const { width, height } = await imageSizeFromFile(filePath);
          properties.width = width;
          properties.height = height;
        } catch (error) {
          console.warn(`이미지 크기를 읽지 못했습니다: ${filePath}`, error);
        }
      }),
    );
  };
