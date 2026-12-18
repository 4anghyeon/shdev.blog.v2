export type HickMeasurement = {
  count: number;
  reactionTime: number;
};

export type HickFit = {
  intercept: number;
  slope: number;
};

/** 힉의 법칙이 쓰는 정보량 log₂(n + 1)을 구한다. */
const toBits = (count: number) => Math.log2(count + 1);

/** 값들의 중앙값을 구한다. 빈 배열이면 null을 돌려준다. */
const median = (values: Array<number>) => {
  if (values.length === 0) return null;

  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);

  if (sorted.length % 2 === 1) return sorted[middle];
  return (sorted[middle - 1] + sorted[middle]) / 2;
};

/** 측정값에 T = a + b·log₂(n + 1)을 최소제곱법으로 맞춘다. 점이 두 개 미만이면 null을 돌려준다. */
const fit = (measurements: Array<HickMeasurement>): HickFit | null => {
  if (measurements.length < 2) return null;

  const xs = measurements.map((measurement) => toBits(measurement.count));
  const ys = measurements.map((measurement) => measurement.reactionTime);
  const meanX = xs.reduce((sum, x) => sum + x, 0) / xs.length;
  const meanY = ys.reduce((sum, y) => sum + y, 0) / ys.length;

  let covariance = 0;
  let varianceX = 0;
  for (const [index, x] of xs.entries()) {
    covariance += (x - meanX) * (ys[index] - meanY);
    varianceX += (x - meanX) ** 2;
  }

  if (varianceX === 0) return null;

  const slope = covariance / varianceX;
  return { intercept: meanY - slope * meanX, slope };
};

/** 맞춘 식으로 선택지 수에 따른 반응 시간을 예측한다. */
const predict = ({ intercept, slope }: HickFit, count: number) =>
  intercept + slope * toBits(count);

export const hickLawHelper = {
  toBits,
  median,
  fit,
  predict,
} as const;
