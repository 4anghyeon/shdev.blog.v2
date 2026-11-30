import { cn } from "#/shared/lib/tailwind";

interface SectionDividerProps {
  className?: string;
}

/** 본문 h2 사이에 두는, 매화 한 송이와 양옆 물결 무늬로 된 구분선 */
export function SectionDivider({ className }: SectionDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex items-center justify-center gap-3", className)}
    >
      <Wave className="mask-l-from-0%" />
      <span className="mask-[url(/images/plum-blossom.svg)] mask-contain mask-center mask-no-repeat size-6 shrink-0 bg-[#C06070]" />
      <Wave className="mask-r-from-0%" />
    </div>
  );
}

interface WaveProps {
  className?: string;
}

/** 두 번 잔잔하게 굽이치는 물결선 */
function Wave({ className }: WaveProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 128 8"
      className={cn("h-2 w-32 shrink-0 overflow-visible", className)}
    >
      <path
        d="M0 4q16-3 32 0t32 0t32 0t32 0"
        fill="none"
        strokeWidth="1.2"
        strokeLinecap="round"
        className="stroke-ink-faint"
      />
    </svg>
  );
}
