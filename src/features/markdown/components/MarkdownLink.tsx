import { ArrowUpRight } from "lucide-react";
import { type MouseEvent, type ReactNode, useState } from "react";
import {
  PostPreviewModal,
  type PreviewOrigin,
} from "#/features/post-preview/components/PostPreviewModal";
import { Link } from "#/shared/components/Link";

const POST_PATH_PATTERN = /^\/[^/]+\/post\/[^/?#]+/;

/** 끝의 `/`를 떼어 같은 경로를 같은 문자열로 맞춘다 */
const trimTrailingSlash = (pathname: string) => pathname.replace(/\/+$/, "");

/** 지금 보고 있는 글이 아닌, 다른 글로 가는 링크인지 판별한다 */
const isOtherPostLink = (href: string) => {
  if (!POST_PATH_PATTERN.test(href)) return false;

  const { pathname } = new URL(href, window.location.href);
  return (
    trimTrailingSlash(pathname) !== trimTrailingSlash(window.location.pathname)
  );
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

  const isInternal = href?.startsWith("/") || href?.startsWith("#");

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!href || isModifiedClick(event)) return;
    // 미리보기 iframe 안에서는 모달을 겹쳐 띄우지 않고 그 안에서 이동한다
    if (window.self !== window.top) return;
    if (!isOtherPostLink(href)) return;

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
        {!isInternal && (
          <span className="not-prose inline-flex">
            <ArrowUpRight size={16} />
          </span>
        )}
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
