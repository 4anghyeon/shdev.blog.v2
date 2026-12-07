import { useState } from "react";
import { StepControls } from "./StepControls";

type Preview = "fallback" | "both" | "content";

const STEPS: {
  title: string;
  description: string;
  html: string;
  preview: Preview;
}[] = [
  {
    title: "셸 전송",
    description:
      "Fizz가 대기 중인 경계를 만나면 폴백을 먼저 쓰고 경계 주석으로 감싼다. 연결은 열린 채로 남는다.",
    html: `<h1>상품 목록</h1>
<!--$?-->
<template id="B:0"></template>
<p>리뷰를 불러오는 중</p>
<!--/$-->`,
    preview: "fallback",
  },
  {
    title: "콘텐츠 도착",
    description:
      "리뷰가 준비되면 같은 응답에 숨겨진 콘텐츠와 교체 스크립트가 이어서 흘러온다.",
    html: `<div hidden id="S:0">
  <ul><li>배송이 빨라요</li></ul>
</div>
<script>$RC("B:0", "S:0")</script>`,
    preview: "both",
  },
  {
    title: "교체 대기",
    description:
      "$RC는 책갈피와 콘텐츠를 짝지어 대기열에 넣고 주석을 $~로 바꾼다. 교체는 최대 300ms 간격으로 묶인다.",
    html: `<!--$~-->
<template id="B:0"></template>
<p>리뷰를 불러오는 중</p>
<!--/$-->`,
    preview: "both",
  },
  {
    title: "교체 완료",
    description:
      "$RV가 폴백을 걷어내고 콘텐츠를 끼운다. 주석은 $로 남아 하이드레이션 때 표지판 역할을 한다.",
    html: `<!--$-->
<ul><li>배송이 빨라요</li></ul>
<!--/$-->`,
    preview: "content",
  },
];

/** Suspense 경계가 스트리밍으로 폴백에서 콘텐츠로 바뀌는 과정을 단계별로 보여준다 */
export function StreamingBoundaryStepper() {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <div className="hanji space-y-4 rounded-xs border border-line bg-paper p-5 text-sm">
      <div>
        <p className="font-semibold text-ink-strong">{current.title}</p>
        <p className="mt-1 text-ink text-xs leading-relaxed">
          {current.description}
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <pre className="overflow-x-auto rounded-xs border border-line bg-paper-solid p-3 font-ubuntu-mono text-ink text-xs leading-relaxed">
          {current.html}
        </pre>

        <div className="rounded-xs border border-line bg-paper-solid p-3">
          <p className="mb-2 font-ubuntu-mono text-ink-faint text-xs">
            브라우저 화면
          </p>
          <p className="font-bold text-ink-strong">상품 목록</p>
          {current.preview !== "content" && (
            <p className="mt-2 animate-pulse text-ink-muted text-xs">
              리뷰를 불러오는 중
            </p>
          )}
          {current.preview === "content" && (
            <ul className="mt-2 list-disc pl-4 text-ink text-xs">
              <li>배송이 빨라요</li>
              <li>포장이 꼼꼼해요</li>
            </ul>
          )}
          {current.preview === "both" && (
            <p className="mt-3 rounded-xs border border-line p-2 text-ink-faint text-xs">
              숨겨진 div#S:0 (아직 보이지 않음)
            </p>
          )}
        </div>
      </div>

      <StepControls step={step} total={STEPS.length} onChange={setStep} />
    </div>
  );
}
