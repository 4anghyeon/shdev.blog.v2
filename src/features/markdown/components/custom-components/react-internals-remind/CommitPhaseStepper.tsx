import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { cn } from "#/shared/lib/tailwind";
import { StepPlayerButtons } from "./StepPlayerButtons";
import { useStepPlayer } from "./useStepPlayer";

type Version = "old" | "new";
type Tone = "render" | "commit" | "browser" | "effect";
type Panel = "root" | "fiber" | "dom" | "code" | "screen";

type Probe = { code: string; count: number };

type Step = {
  phase: string;
  tone: Tone;
  action: string;
  rootCurrent: Version;
  dom: Version;
  painted: Version;
  showFlags: boolean;
  activeIds: string[];
  changed: Partial<Record<Panel, string>>;
  probe?: Probe;
};

type FiberRow = {
  id: string;
  label: string;
  depth: number;
  flag?: string;
  deleted?: boolean;
};

type DomNode = {
  id: string;
  label: string;
  closing?: string;
  children?: DomNode[];
  removed?: boolean;
};

const STEP_INTERVAL_MS = 2600;

const FIBER_ROWS: FiberRow[] = [
  { id: "search-box", label: "SearchBox", depth: 0, flag: "subtreeFlags" },
  { id: "section", label: "section", depth: 1, flag: "ChildDeletion" },
  { id: "input", label: "input", depth: 2 },
  { id: "span", label: "span", depth: 2, deleted: true },
  { id: "ul", label: "ul", depth: 2, flag: "ChildDeletion" },
  { id: "item-1", label: "ProductItem p1", depth: 3 },
  { id: "item-2", label: "ProductItem p2", depth: 3 },
  { id: "item-3", label: "ProductItem p3", depth: 3, deleted: true },
];

const DOM_TREE: DomNode = {
  id: "section",
  label: "<section>",
  closing: "</section>",
  children: [
    { id: "input", label: "<input />" },
    { id: "span", label: "<span>검색 중</span>", removed: true },
    {
      id: "ul",
      label: "<ul>",
      closing: "</ul>",
      children: [
        { id: "li-1", label: "<li>무선 키보드</li>" },
        { id: "li-2", label: "<li>무선 마우스</li>" },
        { id: "li-3", label: "<li>USB 허브</li>", removed: true },
      ],
    },
  ],
};

const SCREEN_ITEMS = [
  { label: "무선 키보드" },
  { label: "무선 마우스" },
  { label: "USB 허브", removed: true },
];

const STEPS: Step[] = [
  {
    phase: "렌더 완료",
    tone: "render",
    action:
      "렌더 단계가 새 Fiber 트리를 완성했다. section과 ul에 ChildDeletion 표시가 붙어 있고, 그 위의 SearchBox에는 subtreeFlags로 모여 있다.",
    rootCurrent: "old",
    dom: "old",
    painted: "old",
    showFlags: true,
    activeIds: ["search-box", "section", "ul"],
    changed: { fiber: "표시가 붙음" },
  },
  {
    phase: "Before mutation",
    tone: "commit",
    action:
      "DOM을 바꾸기 전에 읽어야 할 값을 읽는다. 클래스 컴포넌트의 getSnapshotBeforeUpdate가 이때 실행되고, 아직 바뀌기 전의 DOM을 본다.",
    rootCurrent: "old",
    dom: "old",
    painted: "old",
    showFlags: true,
    activeIds: [],
    changed: { code: "실행" },
    probe: { code: "getSnapshotBeforeUpdate()", count: 3 },
  },
  {
    phase: "Mutation",
    tone: "commit",
    action:
      "subtreeFlags를 따라 표시가 있는 Fiber만 찾아간다. section에서 span을, ul에서 USB 허브 li를 지운다. DOM은 바뀌었지만 화면은 아직 그대로다.",
    rootCurrent: "old",
    dom: "new",
    painted: "old",
    showFlags: true,
    activeIds: ["section", "ul"],
    changed: { dom: "노드 2개 지움" },
  },
  {
    phase: "트리 교체",
    tone: "commit",
    action:
      "root.current가 새 트리를 가리킨다. 지금부터는 새 트리가 current 트리이고, 이전 트리는 다음 렌더의 작업 공간으로 남는다.",
    rootCurrent: "new",
    dom: "new",
    painted: "old",
    showFlags: false,
    activeIds: [],
    changed: { root: "가리키는 트리 바뀜", fiber: "current가 됨" },
  },
  {
    phase: "Layout",
    tone: "commit",
    action:
      "ref를 연결하고 useLayoutEffect를 실행한다. 여기서 DOM을 읽으면 li가 2개지만, 화면에는 아직 3개가 보인다. 페인트 전이기 때문이다.",
    rootCurrent: "new",
    dom: "new",
    painted: "old",
    showFlags: false,
    activeIds: [],
    changed: { code: "실행" },
    probe: { code: "useLayoutEffect()", count: 2 },
  },
  {
    phase: "페인트",
    tone: "browser",
    action:
      "커밋이 끝나고 브라우저에 차례가 돌아오면, 바뀐 DOM으로 화면을 다시 그린다. 이제 화면에도 li가 2개다.",
    rootCurrent: "new",
    dom: "new",
    painted: "new",
    showFlags: false,
    activeIds: [],
    changed: { screen: "다시 그림" },
  },
  {
    phase: "useEffect",
    tone: "effect",
    action:
      "트랜지션 렌더라서 useEffect는 커밋 안에서 실행하지 않고, 따로 예약해 둔 태스크에서 실행한다. 이미 그려진 화면 뒤에 실행된다.",
    rootCurrent: "new",
    dom: "new",
    painted: "new",
    showFlags: false,
    activeIds: [],
    changed: { code: "실행" },
    probe: { code: "useEffect()", count: 2 },
  },
];

const TONE_BORDER: Record<Tone, string> = {
  render: "border-pigment-celadon",
  commit: "border-seal-line",
  browser: "border-ink-faint",
  effect: "border-pigment-indigo",
};

const TONE_TEXT: Record<Tone, string> = {
  render: "text-pigment-celadon",
  commit: "text-seal",
  browser: "text-ink-muted",
  effect: "text-pigment-indigo",
};

type StepPanelProps = {
  title: string;
  badge?: string;
  children: ReactNode;
};

/** 제목과 내용을 담는 영역. 이번 단계에서 바뀐 영역은 테두리와 배지로 표시한다 */
function StepPanel({ title, badge, children }: StepPanelProps) {
  return (
    <section
      className={cn(
        "space-y-2 rounded-xs border p-2.5 transition-colors duration-300",
        badge ? "border-seal-line bg-seal-surface" : "border-line-subtle",
      )}
    >
      <div className="flex min-h-5 items-center justify-between gap-2">
        <p className="font-semibold text-ink-muted text-xs">{title}</p>
        {badge && (
          <span className="rounded-xs border border-seal-line bg-paper-solid px-1.5 py-0.5 text-[10px] text-seal">
            {badge}
          </span>
        )}
      </div>
      {children}
    </section>
  );
}

type DomViewProps = {
  node: DomNode;
  version: Version;
};

/** DOM 노드를 부모 자식 관계대로 중첩해서 그린다. 지울 노드는 지우기 전에는 점선, 지운 뒤에는 흐리게 남겨 둔다 */
function DomView({ node, version }: DomViewProps) {
  const isGone = node.removed && version === "new";

  return (
    <div
      className={cn(
        "rounded-xs border px-2 py-1 transition-all duration-300",
        node.removed && !isGone && "border-seal-line border-dashed text-seal",
        isGone && "border-line-subtle border-dashed text-ink-faint opacity-50",
        !node.removed && "border-line-subtle bg-paper-solid text-ink-strong",
      )}
    >
      <code className={cn("text-xs", isGone && "line-through")}>
        {node.label}
      </code>
      {node.children && (
        <div className="mt-1 space-y-1 pl-3">
          {node.children.map((child) => (
            <DomView key={child.id} node={child} version={version} />
          ))}
        </div>
      )}
      {node.closing && (
        <code className="mt-1 block text-xs">{node.closing}</code>
      )}
    </div>
  );
}

/** 사용자가 실제로 보고 있는 화면을 흉내 낸다. 지운 항목은 자리를 남긴 채 흐리게 보여준다 */
function ScreenView({ version }: { version: Version }) {
  const isNew = version === "new";
  const goneClass = "text-ink-faint line-through opacity-50";

  return (
    <div className="space-y-2 rounded-xs border border-line-subtle bg-paper-solid p-2.5 text-xs">
      <div className="rounded-xs border border-line px-2 py-1 text-ink-strong">
        무선
      </div>
      <p
        className={cn(
          "text-ink-muted transition-opacity duration-300",
          isNew && goneClass,
        )}
      >
        검색 중
      </p>
      <ul className="list-disc space-y-0.5 pl-4 text-ink">
        {SCREEN_ITEMS.map((item) => (
          <li
            key={item.label}
            className={cn(
              "transition-opacity duration-300",
              item.removed && isNew && goneClass,
            )}
          >
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** 필터 결과가 적용되는 커밋에서 DOM, root.current, 화면이 바뀌는 순서를 보여준다 */
export function CommitPhaseStepper() {
  const shouldReduceMotion = useReducedMotion();
  const { step, isFirst, isLast, isRunning, play, pause, goTo } = useStepPlayer(
    STEPS.length,
    STEP_INTERVAL_MS,
  );

  const current = STEPS[step];
  const isDomChanged = current.dom === "new";
  const fiberRole =
    current.rootCurrent === "new" ? "current" : "workInProgress";

  return (
    <div className="hanji space-y-3 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <ol className="flex flex-wrap gap-1">
        {STEPS.map((item, index) => (
          <li key={item.phase}>
            <button
              type="button"
              onClick={() => goTo(index)}
              className={cn(
                "rounded-xs border px-2 py-0.5 font-ubuntu-mono text-[11px] transition-colors",
                index === step
                  ? cn(
                      "bg-paper-solid",
                      TONE_BORDER[item.tone],
                      TONE_TEXT[item.tone],
                    )
                  : "border-line-subtle text-ink-faint hover:text-ink",
              )}
            >
              {item.phase}
            </button>
          </li>
        ))}
      </ol>

      <StepPanel
        title="root.current가 가리키는 트리"
        badge={current.changed.root}
      >
        <div className="grid grid-cols-2 gap-2 pt-1 text-xs">
          {(["old", "new"] as const).map((version) => {
            const isPointed = current.rootCurrent === version;
            return (
              <div
                key={version}
                className={cn(
                  "relative rounded-xs border px-2 py-1.5 text-center transition-colors",
                  isPointed
                    ? "border-ink-strong bg-paper-solid text-ink-strong"
                    : "border-line-subtle text-ink-faint",
                )}
              >
                {version === "old" ? "이전 트리" : "새 트리"}
                {isPointed && (
                  <motion.span
                    layoutId="commit-root-pointer"
                    transition={{ duration: shouldReduceMotion ? 0 : 0.4 }}
                    className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-xs bg-seal px-1.5 font-ubuntu-mono text-[10px] text-paper-solid"
                  >
                    current
                  </motion.span>
                )}
              </div>
            );
          })}
        </div>
      </StepPanel>

      <div className="grid gap-3 sm:grid-cols-2">
        <StepPanel
          title={`새 Fiber 트리 (${fiberRole})`}
          badge={current.changed.fiber}
        >
          <ul className="space-y-1">
            {FIBER_ROWS.map((row) => {
              const isActive = current.activeIds.includes(row.id);
              const isGone = row.deleted && isDomChanged;
              return (
                <li
                  key={row.id}
                  style={{ marginLeft: `${row.depth * 14}px` }}
                  className={cn(
                    "flex items-center gap-2 rounded-xs border px-2 py-1 transition-all duration-300",
                    isActive
                      ? cn(
                          "bg-paper-solid text-ink-strong",
                          TONE_BORDER[current.tone],
                        )
                      : "border-line-subtle bg-paper-solid text-ink",
                    row.deleted && "border-dashed text-ink-faint",
                    isGone && "opacity-40",
                  )}
                >
                  <code
                    className={cn("text-xs", row.deleted && "line-through")}
                  >
                    {row.label}
                  </code>
                  {row.deleted && (
                    <span className="text-[10px] text-seal">
                      {isGone ? "지워짐" : "지울 Fiber"}
                    </span>
                  )}
                  <span
                    className={cn(
                      "ml-auto font-ubuntu-mono text-[10px] text-seal transition-opacity",
                      (!row.flag || !current.showFlags) && "opacity-0",
                    )}
                  >
                    {row.flag ?? "-"}
                  </span>
                </li>
              );
            })}
          </ul>
        </StepPanel>

        <div className="space-y-3">
          <StepPanel title="DOM" badge={current.changed.dom}>
            <DomView node={DOM_TREE} version={current.dom} />
          </StepPanel>

          <StepPanel
            title="이 시점에 실행되는 코드"
            badge={current.changed.code}
          >
            <p
              className={cn(
                "font-ubuntu-mono text-xs",
                current.probe ? "text-ink-strong" : "text-ink-faint",
              )}
            >
              {current.probe ? (
                <>
                  {current.probe.code}에서 DOM을 읽으면 li{" "}
                  <span className="text-seal">{current.probe.count}개</span>
                </>
              ) : (
                "없음"
              )}
            </p>
          </StepPanel>

          <StepPanel title="화면에 그려진 모습" badge={current.changed.screen}>
            <ScreenView version={current.painted} />
          </StepPanel>
        </div>
      </div>

      <section
        className={cn(
          "min-h-28 space-y-1 rounded-xs border bg-paper-solid p-3",
          TONE_BORDER[current.tone],
        )}
      >
        <p className={cn("font-ubuntu-mono text-xs", TONE_TEXT[current.tone])}>
          {current.phase}
        </p>
        <p className="text-ink text-xs leading-relaxed">{current.action}</p>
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
