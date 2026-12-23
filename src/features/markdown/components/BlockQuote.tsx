import type { ReactNode } from "react";

interface BlockquoteProps {
  children: ReactNode;
  attribs?: Record<string, string>;
}

/** 세로 붓선 옆에 붓글씨로 쓴 인용문. data-cite가 있으면 아래에 출처를 표시한다 */
export function Blockquote({ children, attribs }: BlockquoteProps) {
  const cite = attribs?.["data-cite"];

  return (
    <blockquote
      className="before:mask-brush-edge relative my-6 bg-linear-to-r from-ink/4 to-transparent py-4 pr-5 pl-6 before:absolute before:inset-y-0 before:-left-1 before:w-3 before:bg-ink-muted/70"
      {...attribs}
    >
      <div className="break-keep font-dokdo text-2xl text-ink-strong [font-synthesis:none] [&>*]:m-0 [&>*]:leading-[1.35]">
        {children}
      </div>
      {cite && <p className="mt-2 text-ink-muted text-sm">- {cite}</p>}
    </blockquote>
  );
}
