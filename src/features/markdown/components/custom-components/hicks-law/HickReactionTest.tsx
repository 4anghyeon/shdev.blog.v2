import { cva, type VariantProps } from "class-variance-authority";
import { type PropsWithChildren, useEffect, useState } from "react";
import { DiagramPanel } from "#/features/markdown/components/custom-components/DiagramPanel";
import { HickLamp } from "#/features/markdown/components/custom-components/hicks-law/HickLamp";
import { HickResultChart } from "#/features/markdown/components/custom-components/hicks-law/HickResultChart";
import type {
  HickFit,
  HickMeasurement,
} from "#/features/markdown/components/custom-components/hicks-law/hick-law";
import { TapHint } from "#/features/markdown/components/custom-components/hicks-law/TapHint";
import { useHickReactionTest } from "#/features/markdown/components/custom-components/hicks-law/use-hick-reaction-test";

type HickReactionTestState = ReturnType<typeof useHickReactionTest>;

// 이보다 기울기가 작으면 청사초롱 수에 따른 차이가 측정 오차에 묻혔다고 본다
const MIN_MEANINGFUL_SLOPE = 20;

/** 청사초롱 수를 늘려 가며 독자의 반응 시간을 재고, 힉의 법칙 곡선과 비교해 보여준다. */
export function HickReactionTest() {
  const test = useHickReactionTest();

  return (
    <DiagramPanel className="relative flex min-h-96 flex-col items-center justify-center gap-6 space-y-0 px-5 py-8 text-center sm:px-5 sm:py-8">
      <TestStage test={test} />
      {test.phase === "stimulus" && test.idleDeadline !== null && (
        <IdleCountdown deadline={test.idleDeadline} />
      )}
    </DiagramPanel>
  );
}

// 대부분의 시행은 이보다 빨리 끝나므로, 남은 시간이 이만큼일 때부터만 안내한다
const COUNTDOWN_VISIBLE_FROM = 5_000;

/** 청사초롱을 누르지 않고 두면 실험이 초기화되기까지 남은 시간을 보여준다. */
function IdleCountdown({ deadline }: { deadline: number }) {
  const [now, setNow] = useState(() => Date.now());

  const remaining = deadline - now;
  const seconds = Math.max(0, Math.ceil(remaining / 1000));

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(interval);
  }, []);

  if (remaining > COUNTDOWN_VISIBLE_FROM) return null;

  return (
    <p className="absolute right-4 bottom-3 font-ubuntu-mono text-[11px] text-ink-faint">
      {seconds}초 후 초기화
    </p>
  );
}

/** 진행 단계에 맞는 화면을 고른다. */
function TestStage({ test }: { test: HickReactionTestState }) {
  if (test.phase === "intro") {
    return (
      <>
        <p className="font-bold text-3xl text-ink-strong tracking-tight lg:text-4xl">
          반응 속도 실험
        </p>
        <span className="relative">
          <TestButton tone="seal" size="large" onClick={test.start}>
            시작
          </TestButton>
          <TapHint tone="seal" className="top-full left-1/2 -mt-3" />
        </span>
      </>
    );
  }

  if (test.phase === "result") {
    return (
      <>
        <HickResultChart measurements={test.measurements} fit={test.fit} />
        <ResultSummary measurements={test.measurements} fit={test.fit} />
        <TestButton onClick={test.start}>다시 하기</TestButton>
      </>
    );
  }

  return (
    <>
      <TestProgress progress={test.progress} />
      <p className="font-bold text-ink-strong text-xl">
        청사초롱에 불이 켜지면 누르세요!
      </p>
      <LampLine
        count={test.count}
        target={test.target}
        onPress={test.respond}
      />
      <TrialStatus phase={test.phase} />
    </>
  );
}

/** 실험이 얼마나 진행됐는지 막대와 백분율로 보여준다. */
function TestProgress({ progress }: { progress: number }) {
  const percent = Math.round(progress * 100);

  return (
    <div className="flex w-full max-w-md items-center gap-3">
      <div
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="실험 진행률"
        className="h-1 flex-1 overflow-hidden rounded-full bg-paper-hover"
      >
        <div
          className="h-full bg-seal transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      </div>
      <span className="w-9 text-right font-ubuntu-mono text-ink-muted text-xs">
        {percent}%
      </span>
    </div>
  );
}

type LampLineProps = {
  count: number;
  target: number | null;
  onPress: (lampIndex: number, timeStamp: number) => void;
};

/** 줄 하나에 청사초롱을 나란히 매단다. */
function LampLine({ count, target, onPress }: LampLineProps) {
  return (
    <div className="w-full max-w-md border-ink-faint border-t">
      <div className="flex justify-center gap-2 sm:gap-3">
        {Array.from({ length: count }, (_, index) => index).map((index) => (
          <HickLamp
            key={`${count}-${index}`}
            label={`${index + 1}번 청사초롱`}
            isLit={index === target}
            onPress={(timeStamp) => onPress(index, timeStamp)}
          />
        ))}
      </div>
    </div>
  );
}

/** 미리 눌렀거나 다른 청사초롱을 눌렀을 때 안내를 보여준다. */
function TrialStatus({ phase }: Pick<HickReactionTestState, "phase">) {
  if (phase === "early") {
    return <p className="h-5 text-seal text-sm">너무 빨라요!</p>;
  }
  if (phase === "wrong") {
    return <p className="h-5 text-seal text-sm">다른 청사초롱이에요!</p>;
  }
  return <p className="h-5" />;
}

type ResultSummaryProps = {
  measurements: Array<HickMeasurement>;
  fit: HickFit | null;
};

/** 측정 결과를 힉의 법칙에 비추어 문장으로 풀어 준다. */
function ResultSummary({ measurements, fit }: ResultSummaryProps) {
  const fewest = measurements.find((measurement) => measurement.count === 1);
  const most = measurements.find((measurement) => measurement.count === 8);

  if (!fit || !fewest || !most) {
    return (
      <p className="text-ink-muted text-sm">
        측정값이 부족해요. 한 번 더 해 보세요.
      </p>
    );
  }

  if (fit.slope < MIN_MEANINGFUL_SLOPE) {
    return (
      <p className="text-ink text-sm">
        이번 측정에서는 청사초롱 수에 따른 차이가 거의 드러나지 않았다. 집중해서
        한 번 더 해 보자.
      </p>
    );
  }

  return (
    <div className="space-y-1 text-ink text-sm">
      <p>
        청사초롱이 1개에서 8개로{" "}
        <strong className="text-ink-strong">8배</strong> 늘어나는 동안, 반응
        시간은{" "}
        <strong className="text-seal">
          {(most.reactionTime / fewest.reactionTime).toFixed(1)}배
        </strong>
        만 늘었다.
      </p>
      <p>
        청사초롱 수가 두 배가 될 때마다 약{" "}
        <strong className="text-ink-strong">{Math.round(fit.slope)}ms</strong>씩
        더 걸린 셈이다. 이 값이 당신의 <code>b</code>다.
      </p>
    </div>
  );
}

const testButtonVariants = cva("hanji rounded-xs border transition-colors", {
  variants: {
    tone: {
      default:
        "border-line bg-paper-solid text-ink-strong hover:border-ink-faint hover:bg-paper-hover",
      seal: "border-seal bg-seal text-paper-solid hover:opacity-90",
    },
    size: {
      default: "px-4 py-2 text-sm",
      large: "px-10 py-3 font-semibold text-lg",
    },
  },
  defaultVariants: {
    tone: "default",
    size: "default",
  },
});

type TestButtonProps = PropsWithChildren<
  { onClick: () => void } & VariantProps<typeof testButtonVariants>
>;

/** 실험 진행 버튼 */
function TestButton({ onClick, tone, size, children }: TestButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={testButtonVariants({ tone, size })}
    >
      {children}
    </button>
  );
}
