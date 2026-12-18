import { describe, expect, it } from "vitest";
import { hickLawHelper } from "./hick-law";

describe("hickLawHelper.median", () => {
  it("returns the middle value of an odd-length list", () => {
    expect(hickLawHelper.median([900, 300, 400])).toBe(400);
  });

  it("averages the two middle values of an even-length list", () => {
    expect(hickLawHelper.median([300, 500, 400, 1200])).toBe(450);
  });

  it("returns null for an empty list", () => {
    expect(hickLawHelper.median([])).toBeNull();
  });
});

describe("hickLawHelper.fit", () => {
  it("recovers intercept and slope from exact Hick's law data", () => {
    const measurements = [1, 2, 4, 8].map((count) => ({
      count,
      reactionTime: 200 + 150 * Math.log2(count + 1),
    }));

    const result = hickLawHelper.fit(measurements);

    expect(result?.intercept).toBeCloseTo(200);
    expect(result?.slope).toBeCloseTo(150);
  });

  it("returns null when there are fewer than two points", () => {
    expect(hickLawHelper.fit([{ count: 1, reactionTime: 300 }])).toBeNull();
  });

  it("returns null when every point has the same choice count", () => {
    expect(
      hickLawHelper.fit([
        { count: 2, reactionTime: 300 },
        { count: 2, reactionTime: 340 },
      ]),
    ).toBeNull();
  });
});

describe("hickLawHelper.predict", () => {
  it("evaluates the fitted equation", () => {
    expect(hickLawHelper.predict({ intercept: 200, slope: 150 }, 3)).toBe(500);
  });
});
