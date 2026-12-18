import { type RefObject, useEffect, useRef, useState } from "react";
import { Lantern } from "#/features/markdown/components/custom-components/hicks-law/Lantern";
import { cn } from "#/shared/lib/tailwind";

const HEIGHT = 160;
const ROPE_END_Y = 8;
const ROPE_SAG_Y = 56;
const LIT_INTERVAL = 1400;

// 자연스럽게 흩어져 보이도록 줄 길이, 크기, 흔들림 속도를 등롱마다 다르게 준다
const STRING_LENGTHS = [14, 30, 8, 24, 18, 34, 10, 26, 16];
const LANTERN_HEIGHTS = [72, 62, 84, 66, 88, 64, 80, 70, 76];
const SWAY_DURATIONS = [3.6, 4.4, 3.2, 4.8, 4.0, 3.4, 4.6, 3.8, 4.2];

// Tailwind sm 기준. 이보다 좁은 화면에서는 홀수 번째 등롱을 숨긴다
const SHOW_ALL_LANTERNS_QUERY = "(min-width: 40rem)";

const isHiddenOnNarrow = (index: number) => index % 2 === 1;

const LANTERNS = STRING_LENGTHS.map((stringLength, index) => ({
  index,
  /** 본문 폭 안에서의 가로 위치(0~1) */
  position: (index + 0.5) / STRING_LENGTHS.length,
  stringLength,
  height: LANTERN_HEIGHTS[index],
  swayDuration: SWAY_DURATIONS[index],
}));

type RopeSpan = {
  /** 화면 왼쪽 끝에서 본문 왼쪽 끝까지의 거리 */
  offset: number;
  /** 본문 폭 */
  contentWidth: number;
  /** 줄이 걸리는 화면 폭 */
  viewportWidth: number;
};

/** 늘어진 줄의 t(0~1) 지점 높이를 2차 베지어 곡선으로 구한다. */
const ropeY = (t: number) =>
  ROPE_END_Y * (1 - t) ** 2 +
  2 * ROPE_SAG_Y * t * (1 - t) +
  ROPE_END_Y * t ** 2;

/** 본문 폭 안의 위치를 화면 전체에 걸린 줄 위의 위치로 바꿔 그 높이를 구한다. */
const lanternTop = (position: number, span: RopeSpan | null) => {
  if (!span) return ropeY(position);
  const x = span.offset + position * span.contentWidth;
  return ropeY(x / span.viewportWidth);
};

/** 본문 영역이 화면에서 어디에 놓였는지 재고, 크기가 바뀌면 다시 잰다. */
const useRopeSpan = (ref: RefObject<HTMLDivElement | null>) => {
  const [span, setSpan] = useState<RopeSpan | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const measure = () => {
      const rect = element.getBoundingClientRect();
      setSpan({
        offset: rect.left,
        contentWidth: rect.width,
        viewportWidth: document.documentElement.clientWidth,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [ref]);

  return span;
};

/** 힉의 법칙 글의 제목 비주얼. 화면을 가로지르는 줄에 매달린 많은 등롱 중 하나에 불이 옮겨 다닌다. */
export function HicksLawHero() {
  const [litIndex, setLitIndex] = useState(4);
  const containerRef = useRef<HTMLDivElement>(null);

  const span = useRopeSpan(containerRef);
  const ropeWidth = span?.viewportWidth ?? 1000;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const wideScreen = window.matchMedia(SHOW_ALL_LANTERNS_QUERY);
    const interval = window.setInterval(() => {
      setLitIndex((prev) => {
        const candidates = LANTERNS.filter(
          (lantern) =>
            lantern.index !== prev &&
            (wideScreen.matches || !isHiddenOnNarrow(lantern.index)),
        );
        return candidates[Math.floor(Math.random() * candidates.length)].index;
      });
    }, LIT_INTERVAL);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="relative w-full"
      style={{ height: HEIGHT }}
    >
      <svg
        viewBox={`0 0 ${ropeWidth} ${HEIGHT}`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className={cn("absolute top-0 h-full", !span && "inset-x-0 w-full")}
        style={span ? { left: -span.offset, width: span.viewportWidth } : {}}
      >
        <path
          d={`M0 ${ROPE_END_Y} Q${ropeWidth / 2} ${ROPE_SAG_Y} ${ropeWidth} ${ROPE_END_Y}`}
          fill="none"
          strokeWidth={1.2}
          vectorEffect="non-scaling-stroke"
          className="stroke-ink-faint"
        />
      </svg>
      {LANTERNS.map((lantern) => (
        <div
          key={lantern.index}
          className={cn(
            "absolute flex origin-top -translate-x-1/2 animate-lantern-sway flex-col items-center motion-reduce:animate-none",
            isHiddenOnNarrow(lantern.index) && "max-sm:hidden",
          )}
          style={{
            left: `${lantern.position * 100}%`,
            top: lanternTop(lantern.position, span),
            animationDuration: `${lantern.swayDuration}s`,
            animationDelay: `-${lantern.swayDuration / (lantern.index + 2)}s`,
          }}
        >
          <span
            className="w-px bg-ink-faint"
            style={{ height: lantern.stringLength }}
          />
          <Lantern
            isLit={lantern.index === litIndex}
            className="w-auto"
            style={{ height: lantern.height }}
          />
        </div>
      ))}
    </div>
  );
}
