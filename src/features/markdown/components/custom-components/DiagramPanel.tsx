import type { ReactNode } from "react";
import { cn } from "#/shared/lib/tailwind";

type DiagramPanelProps = {
  title?: ReactNode;
  highlighted?: boolean;
  className?: string;
  children: ReactNode;
};

/** 다이어그램의 한 묶음을 옅은 먹빛 면으로 구분한다. 강조할 묶음은 붉은빛 면으로 보여준다 */
export function DiagramPanel({
  title,
  highlighted = false,
  className,
  children,
}: DiagramPanelProps) {
  return (
    <section
      className={cn(
        "min-w-0 space-y-2 rounded-xs p-3 text-sm transition-colors duration-300 sm:p-4",
        highlighted ? "bg-seal-wash" : "bg-ink-wash",
        className,
      )}
    >
      {title && (
        <p
          className={cn(
            "flex items-center gap-1 font-semibold text-xs",
            highlighted ? "text-seal" : "text-ink-muted",
          )}
        >
          {title}
        </p>
      )}
      {children}
    </section>
  );
}
