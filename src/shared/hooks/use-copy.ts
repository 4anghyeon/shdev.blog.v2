import { useState } from "react";

/** 텍스트(와 선택적으로 서식 있는 html)를 클립보드에 복사하고 복사 상태를 관리한다 */
export function useCopy() {
  const [copied, setCopied] = useState(false);

  const write = (text: string, html?: string) => {
    if (!html || typeof ClipboardItem === "undefined") {
      return navigator.clipboard.writeText(text);
    }
    return navigator.clipboard.write([
      new ClipboardItem({
        "text/plain": new Blob([text], { type: "text/plain" }),
        "text/html": new Blob([html], { type: "text/html" }),
      }),
    ]);
  };

  const copy = (text: string, html?: string) => {
    write(text, html).then(() => {
      setCopied(true);
    });
  };

  const resetOnTransitionEnd = (e: React.TransitionEvent) => {
    if (e.propertyName === "opacity") {
      setCopied(false);
    }
  };

  return { copied, copy, resetOnTransitionEnd };
}
