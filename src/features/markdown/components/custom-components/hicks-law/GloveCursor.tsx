import { cn } from "#/shared/lib/tailwind";

const STITCH_PATHS = ["M11 18.5 V21", "M13.5 18.5 V21.5", "M16 18.5 V21"];
const KNUCKLE_PATHS = ["M12 10.5 V13.5", "M15.6 10.8 V13.8", "M19.2 11.4 V14"];

/** 흰 장갑을 낀 손가락 모양 커서. 눌러 보라는 신호로 쓴다. */
export function GloveCursor({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 28"
      aria-hidden="true"
      className={cn("pointer-events-none overflow-visible", className)}
    >
      <path
        d="M8 15 V3.5 A2 2 0 0 1 12 3.5 V10.5 A1.8 1.8 0 0 1 15.6 10.8 A1.8 1.8 0 0 1 19.2 11.4 A1.7 1.7 0 0 1 21.6 12.8 V17.5 Q21.6 22 18 24 H9.5 Q7.6 22.8 6.6 20.6 L3.8 16.6 A1.7 1.7 0 0 1 6.4 14.4 Z"
        strokeWidth={1.3}
        strokeLinejoin="round"
        className="fill-white stroke-stone-900"
      />
      {[...KNUCKLE_PATHS, ...STITCH_PATHS].map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          strokeWidth={1}
          strokeLinecap="round"
          className="stroke-stone-900"
        />
      ))}
      <rect
        x={8.6}
        y={23.6}
        width={10}
        height={3.6}
        rx={1.2}
        strokeWidth={1.3}
        className="fill-white stroke-stone-900"
      />
    </svg>
  );
}
