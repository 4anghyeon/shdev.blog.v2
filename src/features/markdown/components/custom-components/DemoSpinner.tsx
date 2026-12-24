import { cn } from "#/shared/lib/tailwind";

interface DemoSpinnerProps {
  className?: string;
}

/** 데모를 불러오는 동안 영역 가운데에 보여주는 로딩 표시. */
export function DemoSpinner({ className }: DemoSpinnerProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-center text-ink-faint",
        className,
      )}
      aria-hidden
    >
      <div className="size-6 animate-spin rounded-full border-2 border-current border-t-transparent" />
    </div>
  );
}
