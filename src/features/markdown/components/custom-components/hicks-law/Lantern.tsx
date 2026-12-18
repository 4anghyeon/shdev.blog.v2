import { type CSSProperties, useId } from "react";
import { cn } from "#/shared/lib/tailwind";

const INK = "#38251F";
const BODY = "M128 244L256 278L384 244V568L256 604L128 568Z";

type LanternProps = {
  isLit: boolean;
  className?: string;
  style?: CSSProperties;
};

/** 청사초롱 그림. 켜지면 몸통 안쪽에서 촛불빛이 번지고 바깥으로 빛이 퍼진다. */
export function Lantern({ isLit, className, style }: LanternProps) {
  const id = useId();
  const clipId = `${id}-body`;
  const glowId = `${id}-glow`;

  return (
    <svg
      viewBox="118 16 276 758"
      fill="none"
      aria-hidden="true"
      style={style}
      className={cn(
        "overflow-visible",
        isLit &&
          "drop-shadow-[0_0_14px_color-mix(in_oklab,var(--pigment-ochre)_80%,transparent)]",
        className,
      )}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={BODY} />
        </clipPath>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFF6D6" stopOpacity={0.95} />
          <stop offset="55%" stopColor="#FFD48A" stopOpacity={0.45} />
          <stop offset="100%" stopColor="#FFC56B" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g stroke={INK} strokeLinecap="round" strokeLinejoin="round">
        <path d="M256 24V104" strokeWidth={9} />
        <path
          d="M256 104C216 104 207 137 237 153C207 169 216 202 256 202C296 202 305 169 275 153C305 137 296 104 256 104Z"
          strokeWidth={8}
        />
        <path d="M224 153H288M256 121V185" strokeWidth={6} />
        <path d="M256 202V224" strokeWidth={9} />
        <path
          d="M128 244L256 210L384 244L256 278Z"
          fill={INK}
          strokeWidth={8}
        />
        <path d={BODY} fill="#F7F0E5" strokeWidth={10} />
        <path d="M136 256L249 286V414L136 399Z" fill="#E33432" stroke="none" />
        <path d="M263 286L376 256V399L263 414Z" fill="#C92F2D" stroke="none" />
        <path d="M136 407L249 422V594L136 562Z" fill="#315DB4" stroke="none" />
        <path d="M263 422L376 407V562L263 594Z" fill="#20488F" stroke="none" />
        {isLit && (
          <ellipse
            cx={256}
            cy={420}
            rx={130}
            ry={180}
            fill={`url(#${glowId})`}
            stroke="none"
            clipPath={`url(#${clipId})`}
          />
        )}
        <path d="M256 278V600M128 403L256 422L384 403" strokeWidth={9} />
        <path d="M128 568L256 604L384 568" strokeWidth={9} />
        <path d="M256 604V625" strokeWidth={9} />
        <circle cx={256} cy={638} r={16} fill="#D9A66A" strokeWidth={7} />
        <path d="M232 653H280L275 676H237Z" fill="#D93632" strokeWidth={6} />
        <path
          d="M239 676C238 708 222 740 216 752M250 676C250 711 246 741 244 754M262 676C262 711 266 741 268 754M273 676C274 708 290 740 296 752"
          stroke="#2856A6"
          strokeWidth={12}
        />
        <path d="M216 752Q256 768 296 752" strokeWidth={7} />
      </g>
    </svg>
  );
}
