const MAX_DISPLAY_HEIGHT = 400;

/** 본문에 적힌 이미지 경로를 실제로 제공되는 주소로 바꾼다. */
export const resolvePostImageSrc = (src: string, slug: string) => {
  if (src.startsWith("/") || src.startsWith("http")) return src;

  const filename = src.split("/").pop() ?? src;

  return `/images/posts/${slug}/${filename}`;
};

/** 원본 비율을 지키면서 본문 이미지의 최대 높이에 맞춘 크기를 구한다. */
export const fitPostImageSize = (width: number, height: number) => {
  const scale = Math.min(1, MAX_DISPLAY_HEIGHT / height);
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
};
