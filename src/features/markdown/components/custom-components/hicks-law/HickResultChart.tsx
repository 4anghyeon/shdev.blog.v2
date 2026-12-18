import {
  type HickFit,
  type HickMeasurement,
  hickLawHelper,
} from "#/features/markdown/components/custom-components/hicks-law/hick-law";

const WIDTH = 360;
const HEIGHT = 220;
const PADDING = { top: 24, right: 16, bottom: 36, left: 48 };
const MAX_COUNT = 9;
const X_TICKS = [1, 2, 4, 8];
const Y_TICK_COUNT = 4;
const CURVE_SAMPLES = Array.from(
  { length: 81 },
  (_, index) => 0.5 + index / 10,
);

type HickResultChartProps = {
  measurements: Array<HickMeasurement>;
  fit: HickFit | null;
};

/** 독자가 측정한 반응 시간과 그에 맞춘 힉의 법칙 곡선을 그린다. */
export function HickResultChart({ measurements, fit }: HickResultChartProps) {
  const plotWidth = WIDTH - PADDING.left - PADDING.right;
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const largest = Math.max(
    ...measurements.map((measurement) => measurement.reactionTime),
    fit ? hickLawHelper.predict(fit, MAX_COUNT) : 0,
  );
  const maxY = Math.ceil((largest * 1.15) / 100) * 100;
  const yTicks = Array.from(
    { length: Y_TICK_COUNT + 1 },
    (_, index) => (maxY / Y_TICK_COUNT) * index,
  );

  const toX = (count: number) => PADDING.left + (count / MAX_COUNT) * plotWidth;
  const toY = (reactionTime: number) =>
    PADDING.top + plotHeight - (Math.max(reactionTime, 0) / maxY) * plotHeight;

  const curvePath = fit
    ? CURVE_SAMPLES.map((count, index) => {
        const command = index === 0 ? "M" : "L";
        return `${command}${toX(count)},${toY(hickLawHelper.predict(fit, count))}`;
      }).join(" ")
    : null;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="w-full font-ubuntu-mono text-[10px]"
      role="img"
      aria-label="청사초롱 개수에 따른 나의 반응 시간"
    >
      {yTicks.map((tick) => (
        <g key={tick}>
          <line
            x1={PADDING.left}
            x2={WIDTH - PADDING.right}
            y1={toY(tick)}
            y2={toY(tick)}
            className="stroke-line-subtle"
          />
          <text
            x={PADDING.left - 8}
            y={toY(tick)}
            textAnchor="end"
            dominantBaseline="middle"
            className="fill-ink-faint"
          >
            {tick}
          </text>
        </g>
      ))}
      {X_TICKS.map((tick) => (
        <text
          key={tick}
          x={toX(tick)}
          y={HEIGHT - PADDING.bottom + 16}
          textAnchor="middle"
          className="fill-ink-muted"
        >
          {tick}
        </text>
      ))}
      <text
        x={WIDTH - PADDING.right}
        y={HEIGHT - 4}
        textAnchor="end"
        className="fill-ink-faint"
      >
        청사초롱 개수
      </text>
      <text x={4} y={12} className="fill-ink-faint">
        ms
      </text>
      {curvePath && (
        <path
          d={curvePath}
          fill="none"
          strokeWidth={1.5}
          strokeDasharray="4 3"
          className="stroke-ink-muted"
        />
      )}
      {measurements.map((measurement) => (
        <g key={measurement.count}>
          <circle
            cx={toX(measurement.count)}
            cy={toY(measurement.reactionTime)}
            r={4.5}
            className="fill-seal"
          />
          <text
            x={toX(measurement.count)}
            y={toY(measurement.reactionTime) - 10}
            textAnchor="middle"
            className="fill-ink-strong"
          >
            {Math.round(measurement.reactionTime)}
          </text>
        </g>
      ))}
    </svg>
  );
}
