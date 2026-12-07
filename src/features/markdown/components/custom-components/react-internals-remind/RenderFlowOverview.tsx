import { ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { cn } from "#/shared/lib/tailwind";

type Step = { label: string; sub: string };

const BUILDING_BLOCKS: Step[] = [
  { label: "JSX", sub: "jsx() 함수 호출" },
  { label: "React 엘리먼트", sub: "렌더마다 새로 만드는 객체" },
  { label: "Fiber 트리", sub: "렌더 사이에 남는 정보" },
];

const UPDATE_LOOP: Step[] = [
  { label: "업데이트", sub: "setState, root.render" },
  { label: "렌더 예약", sub: "Lane으로 우선순위 결정" },
  { label: "렌더 단계", sub: "바뀐 점 기록, 중단 가능" },
  { label: "커밋 단계", sub: "DOM 반영, 중단 불가" },
];

const SERVER_STEPS: Step[] = [
  { label: "서버 렌더링", sub: "Flight와 Fizz" },
  { label: "하이드레이션", sub: "기존 DOM에 Fiber 연결" },
];

type StepGroupProps = {
  title: ReactNode;
  steps: Step[];
  highlighted?: boolean;
};

/** 단계 묶음을 화살표로 이어 한 줄로 보여준다 */
function StepGroup({ title, steps, highlighted = false }: StepGroupProps) {
  return (
    <section
      className={cn(
        "rounded-xs border p-3 sm:p-4",
        highlighted ? "border-seal-line bg-seal-surface" : "border-line-subtle",
      )}
    >
      <p
        className={cn(
          "mb-3 flex items-center gap-1 font-semibold text-xs",
          highlighted ? "text-seal" : "text-ink-muted",
        )}
      >
        {title}
      </p>
      <div className="flex flex-col items-stretch gap-1.5 sm:flex-row">
        {steps.map((step, index) => (
          <Fragment key={step.label}>
            {index > 0 && (
              <ChevronRight className="size-4 shrink-0 rotate-90 self-center text-ink-faint sm:rotate-0" />
            )}
            <div
              className={cn(
                "min-w-0 flex-1 rounded-xs border bg-paper-solid px-2 py-2 text-center",
                highlighted ? "border-seal-line" : "border-line",
              )}
            >
              <p className="break-keep font-semibold text-ink-strong">
                {step.label}
              </p>
              <p className="break-keep text-ink-muted text-xs">{step.sub}</p>
            </div>
          </Fragment>
        ))}
      </div>
    </section>
  );
}

/** React가 화면을 그리는 흐름을, 렌더에 쓰이는 재료와 렌더가 필요할 때마다 반복되는 구간, 서버 렌더링 구간으로 나눠 보여준다 */
export function RenderFlowOverview() {
  return (
    <div className="hanji space-y-2 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <StepGroup title="화면을 그릴 재료" steps={BUILDING_BLOCKS} />
      <div className="flex justify-center">
        <ChevronDown className="size-4 text-ink-faint" />
      </div>
      <StepGroup
        title={
          <>
            <RotateCcw className="size-3" />첫 렌더와 상태가 바뀔 때마다 반복
          </>
        }
        steps={UPDATE_LOOP}
        highlighted
      />
      <StepGroup
        title="서버 렌더링을 쓰면 첫 화면은 서버에서 먼저"
        steps={SERVER_STEPS}
      />
    </div>
  );
}
