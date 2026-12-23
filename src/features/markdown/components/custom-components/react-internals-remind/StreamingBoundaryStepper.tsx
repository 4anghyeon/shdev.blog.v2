import { cn } from "#/shared/lib/tailwind";
import { StepPlayerButtons } from "./StepPlayerButtons";
import { useStepPlayer } from "./useStepPlayer";

type DomLine = { text: string; isNew?: boolean; isHidden?: boolean };

type Step = {
  title: string;
  description: string;
  dom: DomLine[];
  showsReviews: boolean;
};

const STEP_INTERVAL_MS = 2600;

const STEPS: Step[] = [
  {
    title: "먼저 준비된 HTML 도착",
    description:
      "리뷰 데이터는 아직 없다. 서버는 기다리지 않고 폴백을 넣은 HTML부터 보낸다. 폴백은 <!--$?--> 주석으로 감싸서 아직 기다리는 경계라고 표시해 둔다. 응답은 끝나지 않고 열려 있다.",
    dom: [
      { text: "<h1>상품 목록</h1>", isNew: true },
      { text: "<!--$?-->", isNew: true },
      { text: '<template id="B:0"></template>', isNew: true },
      { text: "<p>리뷰를 불러오는 중</p>", isNew: true },
      { text: "<!--/$-->", isNew: true },
    ],
    showsReviews: false,
  },
  {
    title: "리뷰 HTML이 이어서 도착",
    description:
      "리뷰가 준비되면 서버는 같은 응답 끝에 리뷰 HTML을 이어 보낸다. 아직 제자리가 아니라서 hidden으로 숨겨 두고, 바로 뒤에 자리를 바꿔 줄 스크립트를 붙인다.",
    dom: [
      { text: "<h1>상품 목록</h1>" },
      { text: "<!--$?-->" },
      { text: '<template id="B:0"></template>' },
      { text: "<p>리뷰를 불러오는 중</p>" },
      { text: "<!--/$-->" },
      { text: '<div hidden id="S:0">', isNew: true, isHidden: true },
      {
        text: "  <ul><li>배송이 빨라요</li></ul>",
        isNew: true,
        isHidden: true,
      },
      { text: "</div>", isNew: true, isHidden: true },
      { text: '<script>$RC("B:0", "S:0")</script>', isNew: true },
    ],
    showsReviews: false,
  },
  {
    title: "스크립트가 폴백을 리뷰로 교체",
    description:
      "$RC는 B:0 자리의 폴백을 걷어내고 S:0의 리뷰를 그 자리로 옮긴다. 주석은 <!--$-->로 바뀌어 이 경계가 끝났다는 표시로 남는다.",
    dom: [
      { text: "<h1>상품 목록</h1>" },
      { text: "<!--$-->", isNew: true },
      { text: "<ul><li>배송이 빨라요</li></ul>", isNew: true },
      { text: "<!--/$-->" },
    ],
    showsReviews: true,
  },
];

/** Suspense 경계가 스트리밍으로 폴백에서 실제 콘텐츠로 바뀌는 과정을 단계별로 보여준다 */
export function StreamingBoundaryStepper() {
  const { step, isFirst, isLast, isRunning, play, pause, goTo } = useStepPlayer(
    STEPS.length,
    STEP_INTERVAL_MS,
  );
  const current = STEPS[step];

  return (
    <div className="hanji space-y-4 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
        <section className="space-y-2">
          <p className="font-semibold text-ink-muted text-xs">브라우저 DOM</p>
          <div className="min-h-60 overflow-x-auto rounded-xs border border-line-subtle bg-paper-solid py-2 text-xs leading-6">
            {current.dom.map((line, index) => (
              <code
                // biome-ignore lint/suspicious/noArrayIndexKey: 단계마다 고정된 줄 목록
                key={index}
                className={cn(
                  "block whitespace-pre border-l-2 px-3 font-mono",
                  line.isNew
                    ? "border-seal-line bg-seal-surface text-ink-strong"
                    : "border-transparent text-ink",
                  line.isHidden && "text-ink-muted",
                )}
              >
                {line.text}
              </code>
            ))}
          </div>
        </section>

        <section className="space-y-2">
          <p className="font-semibold text-ink-muted text-xs">화면</p>
          <div className="rounded-xs border border-line-subtle bg-paper-solid p-3 sm:min-h-60">
            <p className="font-bold text-ink-strong">상품 목록</p>
            {current.showsReviews ? (
              <ul className="mt-2 list-disc pl-4 text-ink text-xs">
                <li>배송이 빨라요</li>
              </ul>
            ) : (
              <p className="mt-2 text-ink-muted text-xs">리뷰를 불러오는 중</p>
            )}
          </div>
        </section>
      </div>

      <section className="min-h-32 space-y-1 rounded-xs border border-line bg-paper-solid p-3 sm:min-h-24">
        <p className="font-semibold text-ink-strong text-xs">{current.title}</p>
        <p className="text-ink text-xs leading-relaxed">
          {current.description}
        </p>
      </section>

      <div className="flex items-center justify-between gap-3">
        <StepPlayerButtons
          isFirst={isFirst}
          isLast={isLast}
          isRunning={isRunning}
          onPlay={play}
          onPause={pause}
          onPrev={() => goTo(step - 1)}
          onNext={() => goTo(step + 1)}
        />
        <span className="font-ubuntu-mono text-ink-muted text-xs">
          {step + 1} / {STEPS.length}
        </span>
      </div>
    </div>
  );
}
