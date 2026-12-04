import { Clipboard, ClipboardCheck } from "lucide-react";
import type { RefObject } from "react";
import { useCopy } from "#/shared/hooks/use-copy";

interface CodeCopyButtonProps {
  code: string;
  contentRef: RefObject<HTMLElement | null>;
}

/** 붙여 넣는 쪽이 언어를 알아보도록 `<code>`에 `language-*` 클래스를 단 html을 만든다 */
const toClipboardHtml = (pre: HTMLPreElement) => {
  const clone = pre.cloneNode(true);
  if (!(clone instanceof HTMLPreElement)) return pre.outerHTML;

  const codeElement = clone.querySelector("code");
  const lang = codeElement?.dataset.lang;
  if (lang) codeElement.classList.add(`language-${lang}`);
  return clone.outerHTML;
};

export function CodeCopyButton({ code, contentRef }: CodeCopyButtonProps) {
  const { copied, copy, resetOnTransitionEnd } = useCopy();

  const handleClick = () => {
    const pre = contentRef.current?.querySelector("pre");
    copy(code, pre ? toClipboardHtml(pre) : undefined);
  };

  return (
    <button
      type="button"
      aria-label="코드 복사"
      className="absolute top-3 right-5.5 cursor-copy rounded-xs border border-line bg-background p-1 text-ink-faint opacity-0 transition-[opacity,color] duration-300 hover:text-ink focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
      onClick={handleClick}
      onTransitionEnd={resetOnTransitionEnd}
    >
      {copied ? (
        <>
          <span className="fade-in slide-in-from-bottom-2 absolute -top-5 left-1/2 origin-bottom -translate-x-1/2 animate-in break-keep bg-background text-ink-muted text-xs">
            복사됨
          </span>
          <ClipboardCheck size={20} />
        </>
      ) : (
        <Clipboard size={20} />
      )}
    </button>
  );
}
