import { ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import { Fragment, type ReactNode } from "react";
import { cn } from "#/shared/lib/tailwind";

type Step = { label: string; sub: string };

const SERVER_RENDERING_STEPS: Step[] = [
  { label: "서버 렌더링", sub: "Flight와 Fizz" },
  { label: "HTML 스트리밍", sub: "Suspense 경계" },
  { label: "하이드레이션", sub: "DOM 연결" },
];

const CLIENT_RENDERING_STEPS: Step[] = [
  { label: "createRoot", sub: "브라우저에서 시작" },
];

const UPDATE_LOOP: Step[] = [
  { label: "렌더 단계", sub: "중단 가능" },
  { label: "커밋 단계", sub: "중단 불가" },
];

type StepGroupProps = {
  title?: ReactNode;
  steps: Step[];
  highlighted?: boolean;
};

/** 단계 묶음을 화살표로 이어 한 줄로 보여준다 */
function StepGroup({ title, steps, highlighted = false }: StepGroupProps) {
  return (
    <section
      className={cn(
        "rounded-md border border-dashed p-3 sm:p-4",
        highlighted ? "border-seal-line bg-seal-surface" : "border-line-subtle",
      )}
    >
      {title && (
        <p
          className={cn(
            "mb-3 flex items-center gap-1 font-semibold text-xs",
            highlighted ? "text-seal" : "text-ink-muted",
          )}
        >
          {title}
        </p>
      )}
      <div className="flex flex-col items-stretch gap-1.5 sm:flex-row sm:items-center">
        {steps.map((step, index) => (
          <Fragment key={step.label}>
            {index > 0 && (
              <ChevronRight className="size-4 shrink-0 rotate-90 self-center text-ink-faint sm:rotate-0" />
            )}
            <div
              className={cn(
                "min-w-0 flex-1 rounded-md border px-2 py-2 text-center",
                highlighted
                  ? "border-seal-line bg-paper-solid"
                  : "border-line bg-paper",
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

/** 서버 렌더링과 클라이언트 렌더링의 시작 구간, 그 뒤 반복되는 렌더와 커밋 구간을 보여준다 */
export function RenderFlowOverview() {
  return (
    <div className="rounded-lg border border-line-subtle bg-paper-raised p-3 text-sm sm:p-5">
      <div className="grid gap-2 sm:grid-cols-[3fr_1fr]">
        <StepGroup title="서버 사이드 렌더링" steps={SERVER_RENDERING_STEPS} />
        <StepGroup
          title="클라이언트 사이드 렌더링"
          steps={CLIENT_RENDERING_STEPS}
        />
      </div>
      <div className="flex justify-center py-1.5">
        <ChevronDown className="size-4 text-ink-faint" />
      </div>
      <StepGroup
        title={
          <>
            <RotateCcw className="size-3" />
            상태가 바뀔 때마다 반복
          </>
        }
        steps={UPDATE_LOOP}
        highlighted
      />
    </div>
  );
}
