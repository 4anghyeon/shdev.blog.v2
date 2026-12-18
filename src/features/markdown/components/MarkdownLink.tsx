import { useLocation } from "@tanstack/react-router";
import { cva } from "class-variance-authority";
import { ArrowUpRight, PictureInPicture2 } from "lucide-react";
import { type MouseEvent, type ReactNode, useState } from "react";
import {
  PostPreviewModal,
  type PreviewOrigin,
} from "#/features/post-preview/components/PostPreviewModal";
import { Link } from "#/shared/components/Link";

const POST_PATH_PATTERN = /^\/[^/]+\/post\/[^/?#]+/;

/** 지금 보고 있는 글이 아닌, 다른 글로 가는 링크인지 판별한다. 끝의 `/`, 쿼리, 해시는 무시하고 글 경로만 비교한다 */
const isOtherPostLink = (href: string | undefined, currentPathname: string) => {
  const postPath = href?.match(POST_PATH_PATTERN)?.[0];
  if (!postPath) return false;

  return postPath !== currentPathname.match(POST_PATH_PATTERN)?.[0];
};

type LinkKind = "preview" | "external";

const LINK_ICONS = {
  external: { Icon: ArrowUpRight, size: 16 },
  preview: { Icon: PictureInPicture2, size: 11 },
} as const;

const linkIconVariants = cva("not-prose inline-flex", {
  variants: {
    kind: {
      external: "",
      preview: "relative -top-[0.5em] ml-0.5 text-ink-muted",
    },
  },
});

/** 링크 끝에 아이콘을 붙일 종류. 외부 링크는 새 탭, 다른 글은 미리보기 창을 뜻하고, 같은 글 안의 링크는 붙이지 않는다 */
const getLinkKind = (
  href: string | undefined,
  isPreviewLink: boolean,
): LinkKind | null => {
  if (isPreviewLink) return "preview";
  if (href?.startsWith("/") || href?.startsWith("#")) return null;
  return "external";
};

/** 미리보기 창이 튀어나올 점. 마우스로 눌렀으면 누른 자리, 키보드로 열었으면 링크 가운데 */
const getPreviewOrigin = (
  event: MouseEvent<HTMLAnchorElement>,
): PreviewOrigin => {
  if (event.detail > 0) return { x: event.clientX, y: event.clientY };

  const rect = event.currentTarget.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};

/** 보조 키를 누르거나 가운데 버튼으로 연 클릭인지 확인한다 */
const isModifiedClick = (event: MouseEvent) =>
  event.button !== 0 ||
  event.metaKey ||
  event.ctrlKey ||
  event.shiftKey ||
  event.altKey;

type MarkdownLinkProps = {
  href?: string;
  children: ReactNode;
};

/** 본문 링크. 다른 글로 가는 링크는 이동하지 않고 미리보기 모달로 연다 */
export function MarkdownLink({ href, children }: MarkdownLinkProps) {
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewOrigin, setPreviewOrigin] = useState<PreviewOrigin | null>(
    null,
  );

  const currentPathname = useLocation({
    select: (location) => location.pathname,
  });

  const isPreviewLink = isOtherPostLink(href, currentPathname);
  const linkKind = getLinkKind(href, isPreviewLink);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!href || isModifiedClick(event)) return;
    // 미리보기 iframe 안에서는 모달을 겹쳐 띄우지 않고 그 안에서 이동한다
    if (window.self !== window.top) return;
    if (!isPreviewLink) return;

    event.preventDefault();
    setPreviewOrigin(getPreviewOrigin(event));
    setIsPreviewOpen(true);
  };

  return (
    <>
      <Link
        className="pb-0.5 text-ink-strong underline decoration-seal/40 underline-offset-4 transition-[color,text-decoration-color] duration-300 hover:text-seal"
        to={href}
        onClick={handleClick}
      >
        {children}
        {linkKind && <LinkIcon kind={linkKind} />}
      </Link>
      {href && (
        <PostPreviewModal
          href={href}
          origin={previewOrigin}
          isOpen={isPreviewOpen}
          onOpenChange={setIsPreviewOpen}
        />
      )}
    </>
  );
}

/** 링크 종류를 알려 주는 끝 아이콘. 미리보기 아이콘은 각주처럼 작게 올려 붙인다 */
function LinkIcon({ kind }: { kind: LinkKind }) {
  const { Icon, size } = LINK_ICONS[kind];

  return (
    <span className={linkIconVariants({ kind })}>
      <Icon size={size} />
    </span>
  );
}
