import { useId } from "react";
import { cn } from "#/shared/lib/tailwind";

const RIB_PATHS = [
  "M9.5 20 Q24 23.5 38.5 20",
  "M7.5 33 Q24 36.5 40.5 33",
  "M9.5 46 Q24 49.5 38.5 46",
];

const TASSEL_PATHS = [
  "M24 61 L24 66",
  "M24 66 L21 72",
  "M24 66 L24 72",
  "M24 66 L27 72",
];

type HickLampProps = {
  isLit: boolean;
  label: string;
  onPress?: (timeStamp: number) => void;
};

/** 줄에 매달린 한지 등롱. 켜지면 안쪽부터 불빛이 번진다. */
export function HickLamp({ isLit, label, onPress }: HickLampProps) {
  const glowId = useId();

  return (
    <button
      type="button"
      aria-label={label}
      disabled={!onPress}
      onPointerDown={(event) => onPress?.(event.timeStamp)}
      className="flex w-full max-w-14 touch-manipulation select-none justify-center disabled:cursor-default"
    >
      <svg
        viewBox="0 0 48 72"
        aria-hidden="true"
        className={cn(
          "w-full overflow-visible",
          isLit &&
            "drop-shadow-[0_0_14px_color-mix(in_oklab,var(--pigment-ochre)_70%,transparent)]",
        )}
      >
        <defs>
          <radialGradient id={glowId} cx="50%" cy="55%" r="60%">
            <stop offset="0%" stopColor="oklch(0.94 0.1 90)" />
            <stop offset="45%" stopColor="var(--pigment-ochre)" />
            <stop offset="100%" stopColor="var(--seal)" />
          </radialGradient>
        </defs>
        <path d="M24 0 L24 6" strokeWidth={1.5} className="stroke-ink-muted" />
        <rect x={15} y={6} width={18} height={5} rx={1} className="fill-ink" />
        <path
          d="M13 11 Q3 33 13 55 L35 55 Q45 33 35 11 Z"
          strokeWidth={1.2}
          fill={isLit ? `url(#${glowId})` : "var(--paper-solid)"}
          className={isLit ? "stroke-seal" : "stroke-ink-faint"}
        />
        {RIB_PATHS.map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            strokeWidth={0.8}
            className={isLit ? "stroke-seal/40" : "stroke-line"}
          />
        ))}
        <rect x={15} y={55} width={18} height={6} rx={1} className="fill-ink" />
        {TASSEL_PATHS.map((d) => (
          <path
            key={d}
            d={d}
            strokeWidth={1.2}
            strokeLinecap="round"
            className="stroke-seal"
          />
        ))}
      </svg>
    </button>
  );
}
