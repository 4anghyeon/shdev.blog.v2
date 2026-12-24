import type { Ref } from "react";
import { DemoSpinner } from "#/features/markdown/components/custom-components/DemoSpinner";
import { cn } from "#/shared/lib/tailwind";

interface DemoCanvasProps {
  ref: Ref<HTMLDivElement>;
  className?: string;
}

/** three.js 캔버스가 들어갈 자리. 캔버스가 추가될 때까지 로딩 표시를 보여준다. */
export function DemoCanvas({ ref, className }: DemoCanvasProps) {
  return (
    <div className={cn("group relative w-full", className)}>
      <DemoSpinner className="absolute inset-0 group-has-[canvas]:hidden" />
      <div ref={ref} className="size-full" />
    </div>
  );
}
