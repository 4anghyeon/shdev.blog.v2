import { motion, useReducedMotion } from "motion/react";
import { type CSSProperties, useState } from "react";
import { cn } from "#/shared/lib/tailwind";
import { StepPlayerButtons } from "./StepPlayerButtons";
import { useStepPlayer } from "./useStepPlayer";

type NodeKind = "component" | "host";
type Phase = "begin" | "complete";

type TreeNode = {
  id: string;
  label: string;
  kind: NodeKind;
  depth: number;
};

type Step = {
  phase: Phase;
  id: string;
  action: string;
  move: string;
};

const NODES: TreeNode[] = [
  { id: "search-box", label: "SearchBox", kind: "component", depth: 0 },
  { id: "section", label: "section", kind: "host", depth: 1 },
  { id: "input", label: "input", kind: "host", depth: 2 },
  { id: "ul", label: "ul", kind: "host", depth: 2 },
  { id: "item-1", label: "ProductItem p1", kind: "component", depth: 3 },
  { id: "li-1", label: "li", kind: "host", depth: 4 },
  { id: "item-2", label: "ProductItem p2", kind: "component", depth: 3 },
  { id: "li-2", label: "li", kind: "host", depth: 4 },
];

/** HTML 태그 Fiber가 만드는 DOM 노드와, DOM 트리에서의 부모 */
const DOM_NODES: Record<string, { label: string; parent: string | null }> = {
  section: { label: "<section>", parent: null },
  input: { label: "<input>", parent: "section" },
  ul: { label: "<ul>", parent: "section" },
  "li-1": { label: "<li>무선 키보드</li>", parent: "ul" },
  "li-2": { label: "<li>무선 마우스</li>", parent: "ul" },
};

const DOM_ORDER = ["section", "input", "ul", "li-1", "li-2"];

const STEP_INTERVAL_MS = 2000;

const STEPS: Step[] = [
  {
    phase: "begin",
    id: "search-box",
    action:
      "SearchBox를 호출하고, 반환된 section React 엘리먼트로 자식 Fiber를 만든다.",
    move: "child로 내려간다",
  },
  {
    phase: "begin",
    id: "section",
    action:
      "props.children에 든 input, ul로 자식 Fiber를 만든다. isPending이 false라 span은 만들지 않는다.",
    move: "child로 내려간다",
  },
  {
    phase: "begin",
    id: "input",
    action: "자식이 없다.",
    move: "자식이 없으니 바로 completeWork를 실행한다",
  },
  {
    phase: "complete",
    id: "input",
    action: "input DOM 노드를 만든다.",
    move: "sibling인 ul로 옆으로 간다",
  },
  {
    phase: "begin",
    id: "ul",
    action: "ProductItem React 엘리먼트 두 개로 자식 Fiber를 만든다.",
    move: "child로 내려간다",
  },
  {
    phase: "begin",
    id: "item-1",
    action:
      "ProductItem을 호출하고, 반환된 li React 엘리먼트로 자식 Fiber를 만든다.",
    move: "child로 내려간다",
  },
  {
    phase: "begin",
    id: "li-1",
    action: "자식이 없다. 글자 하나뿐인 자식은 Fiber로 만들지 않는다.",
    move: "자식이 없으니 바로 completeWork를 실행한다",
  },
  {
    phase: "complete",
    id: "li-1",
    action: "li DOM 노드를 만든다. 아직 부모 DOM 노드가 없어 따로 떨어져 있다.",
    move: "형제가 없으니 return으로 올라간다",
  },
  {
    phase: "complete",
    id: "item-1",
    action: "컴포넌트라 만들 DOM 노드가 없다. 자식들의 표시만 모아 올린다.",
    move: "sibling인 ProductItem p2로 옆으로 간다",
  },
  {
    phase: "begin",
    id: "item-2",
    action:
      "ProductItem을 호출하고, 반환된 li React 엘리먼트로 자식 Fiber를 만든다.",
    move: "child로 내려간다",
  },
  {
    phase: "begin",
    id: "li-2",
    action: "자식이 없다.",
    move: "자식이 없으니 바로 completeWork를 실행한다",
  },
  {
    phase: "complete",
    id: "li-2",
    action: "li DOM 노드를 만든다.",
    move: "형제가 없으니 return으로 올라간다",
  },
  {
    phase: "complete",
    id: "item-2",
    action: "컴포넌트라 만들 DOM 노드가 없다.",
    move: "형제가 없으니 return으로 올라간다",
  },
  {
    phase: "complete",
    id: "ul",
    action: "ul DOM 노드를 만들고, 먼저 만들어 둔 li 두 개를 안에 붙인다.",
    move: "형제가 없으니 return으로 올라간다",
  },
  {
    phase: "complete",
    id: "section",
    action: "section DOM 노드를 만들고, input과 ul을 안에 붙인다.",
    move: "return으로 올라간다",
  },
  {
    phase: "complete",
    id: "search-box",
    action: "컴포넌트라 만들 DOM 노드가 없다.",
    move: "return을 따라 루트까지 올라가면 렌더 단계가 끝난다",
  },
];

/** shiki로 미리 하이라이팅한 토큰. [글자, 라이트 테마 색, 다크 테마 색] */
type CodeToken = [text: string, light: string, dark: string];

type CodeLine = {
  tokens: CodeToken[];
  ids?: string[];
};

/** 예시 코드의 각 줄과, 그 줄에서 만들어지는 Fiber */
const CODE_LINES: CodeLine[] = [
  {
    tokens: [
      ["function", "#0991B6", "#569CD6"],
      [" ", "#002339", "#E6E6E6"],
      ["SearchBox", "#7EB233", "#DCDCAA"],
      ["({ ", "#002339", "#E6E6E6"],
      ["products", "#B1108E", "#9CDCFE"],
      [" }) {", "#002339", "#E6E6E6"],
    ],
    ids: ["search-box"],
  },
  {
    tokens: [
      ["  ", "#002339", "#E6E6E6"],
      ["// ... useState, useTransition, filtered 계산", "#357B42", "#6A9955"],
    ],
  },
  {
    tokens: [
      ["  ", "#002339", "#E6E6E6"],
      ["return", "#7B30D0", "#C586C0"],
      [" (", "#002339", "#E6E6E6"],
    ],
  },
  {
    tokens: [
      ["    ", "#002339", "#E6E6E6"],
      ["<", "#002339", "#808080"],
      ["section", "#0444AC", "#569CD6"],
      [">", "#002339", "#808080"],
    ],
    ids: ["section"],
  },
  {
    tokens: [
      ["      ", "#002339", "#E6E6E6"],
      ["<", "#002339", "#808080"],
      ["input", "#0444AC", "#569CD6"],
      [" ", "#002339", "#E6E6E6"],
      ["value", "#DF8618", "#9CDCFE"],
      ["=", "#7B30D0", "#D4D4D4"],
      ["{", "#002339", "#569CD6"],
      ["query", "#2F86D2", "#9CDCFE"],
      ["}", "#002339", "#569CD6"],
      [" ", "#002339", "#E6E6E6"],
      ["onChange", "#DF8618", "#9CDCFE"],
      ["=", "#7B30D0", "#D4D4D4"],
      ["{", "#002339", "#569CD6"],
      ["handleChange", "#2F86D2", "#9CDCFE"],
      ["}", "#002339", "#569CD6"],
      [" ", "#002339", "#E6E6E6"],
      ["/>", "#002339", "#808080"],
    ],
    ids: ["input"],
  },
  {
    tokens: [
      ["      ", "#002339", "#E6E6E6"],
      ["{", "#002339", "#569CD6"],
      ["isPending", "#2F86D2", "#9CDCFE"],
      [" ", "#002339", "#D4D4D4"],
      ["&&", "#7B30D0", "#D4D4D4"],
      [" ", "#002339", "#D4D4D4"],
      ["<", "#002339", "#808080"],
      ["span", "#0444AC", "#569CD6"],
      [">", "#002339", "#808080"],
      ["검색 중", "#002339", "#D4D4D4"],
      ["</", "#002339", "#808080"],
      ["span", "#0444AC", "#569CD6"],
      [">", "#002339", "#808080"],
      ["}", "#002339", "#569CD6"],
    ],
  },
  {
    tokens: [
      ["      ", "#002339", "#E6E6E6"],
      ["<", "#002339", "#808080"],
      ["ul", "#0444AC", "#569CD6"],
      [">", "#002339", "#808080"],
    ],
    ids: ["ul"],
  },
  {
    tokens: [
      ["        ", "#002339", "#E6E6E6"],
      ["{", "#002339", "#569CD6"],
      ["filtered", "#2F86D2", "#9CDCFE"],
      [".", "#002339", "#D4D4D4"],
      ["map", "#7EB233", "#DCDCAA"],
      ["((", "#002339", "#D4D4D4"],
      ["product", "#B1108E", "#9CDCFE"],
      [") ", "#002339", "#D4D4D4"],
      ["=>", "#0991B6", "#569CD6"],
      [" (", "#002339", "#D4D4D4"],
    ],
  },
  {
    tokens: [
      ["          ", "#002339", "#D4D4D4"],
      ["<", "#002339", "#808080"],
      ["ProductItem", "#DC3EB7", "#4EC9B0"],
      [" ", "#002339", "#D4D4D4"],
      ["key", "#DF8618", "#9CDCFE"],
      ["=", "#7B30D0", "#D4D4D4"],
      ["{", "#002339", "#569CD6"],
      ["product", "#2F86D2", "#9CDCFE"],
      [".", "#002339", "#D4D4D4"],
      ["id", "#2F86D2", "#9CDCFE"],
      ["}", "#002339", "#569CD6"],
      [" ", "#002339", "#D4D4D4"],
      ["product", "#DF8618", "#9CDCFE"],
      ["=", "#7B30D0", "#D4D4D4"],
      ["{", "#002339", "#569CD6"],
      ["product", "#2F86D2", "#9CDCFE"],
      ["}", "#002339", "#569CD6"],
      [" ", "#002339", "#D4D4D4"],
      ["/>", "#002339", "#808080"],
    ],
    ids: ["item-1", "item-2"],
  },
  {
    tokens: [
      ["        ))", "#002339", "#D4D4D4"],
      ["}", "#002339", "#569CD6"],
    ],
  },
  {
    tokens: [
      ["      ", "#002339", "#E6E6E6"],
      ["</", "#002339", "#808080"],
      ["ul", "#0444AC", "#569CD6"],
      [">", "#002339", "#808080"],
    ],
  },
  {
    tokens: [
      ["    ", "#002339", "#E6E6E6"],
      ["</", "#002339", "#808080"],
      ["section", "#0444AC", "#569CD6"],
      [">", "#002339", "#808080"],
    ],
  },
  { tokens: [["  );", "#002339", "#E6E6E6"]] },
  { tokens: [["}", "#002339", "#E6E6E6"]] },
  { tokens: [] },
  {
    tokens: [
      ["function", "#0991B6", "#569CD6"],
      [" ", "#002339", "#E6E6E6"],
      ["ProductItem", "#7EB233", "#DCDCAA"],
      ["({ ", "#002339", "#E6E6E6"],
      ["product", "#B1108E", "#9CDCFE"],
      [" }) {", "#002339", "#E6E6E6"],
    ],
  },
  {
    tokens: [
      ["  ", "#002339", "#E6E6E6"],
      ["return", "#7B30D0", "#C586C0"],
      [" ", "#002339", "#E6E6E6"],
      ["<", "#002339", "#808080"],
      ["li", "#0444AC", "#569CD6"],
      [">", "#002339", "#808080"],
      ["{", "#002339", "#569CD6"],
      ["product", "#2F86D2", "#9CDCFE"],
      [".", "#002339", "#D4D4D4"],
      ["name", "#2F86D2", "#9CDCFE"],
      ["}", "#002339", "#569CD6"],
      ["</", "#002339", "#808080"],
      ["li", "#0444AC", "#569CD6"],
      [">", "#002339", "#808080"],
      [";", "#002339", "#E6E6E6"],
    ],
    ids: ["li-1", "li-2"],
  },
  { tokens: [["}", "#002339", "#E6E6E6"]] },
];

/** completeWork 때 닫는 태그나 닫는 괄호 줄을 가리키는 Fiber와 그 줄 번호 */
const CLOSING_LINES: Record<string, number> = {
  "search-box": 13,
  section: 11,
  ul: 10,
};

/** 지금 단계에서 하이라이트할 예시 코드 줄을 구한다 */
function getActiveLine({ phase, id }: Step) {
  if (phase === "complete" && id in CLOSING_LINES) {
    return CLOSING_LINES[id];
  }
  return CODE_LINES.findIndex((line) => line.ids?.includes(id));
}

type Tab = "traversal" | "code";

const TABS: { id: Tab; label: string }[] = [
  { id: "traversal", label: "순회 과정" },
  { id: "code", label: "예시 코드" },
];

const PHASE_LABEL: Record<Phase, string> = {
  begin: "beginWork",
  complete: "completeWork",
};

const PHASE_BORDER: Record<Phase, string> = {
  begin: "border-pigment-celadon",
  complete: "border-pigment-ochre",
};

const PHASE_TEXT: Record<Phase, string> = {
  begin: "text-pigment-celadon",
  complete: "text-pigment-ochre",
};

const KIND_LABEL: Record<NodeKind, string> = {
  component: "컴포넌트",
  host: "HTML 태그",
};

/** 지정한 단계까지 Fiber마다 beginWork, completeWork가 몇 번째로 실행됐는지 구한다 */
function getOrders(step: number) {
  const orders: Record<string, Partial<Record<Phase, number>>> = {};
  STEPS.slice(0, step + 1).forEach(({ phase, id }, index) => {
    orders[id] = { ...orders[id], [phase]: index + 1 };
  });
  return orders;
}

/** 순회 중인 Fiber의 상태에 맞는 행 스타일을 고른다 */
function getRowClass(isCurrent: boolean, phase: Phase, isVisited: boolean) {
  if (isCurrent) {
    return cn("bg-paper-solid text-ink-strong", PHASE_BORDER[phase]);
  }
  if (isVisited) {
    return "border-line-subtle text-ink";
  }
  return "border-transparent text-ink-faint";
}

type DomTreeProps = {
  id: string;
  created: Set<string>;
  justCreated: string | null;
};

/** 만들어진 DOM 노드를 부모 자식 관계대로 중첩해서 그린다 */
function DomTree({ id, created, justCreated }: DomTreeProps) {
  const children = DOM_ORDER.filter(
    (childId) => DOM_NODES[childId].parent === id && created.has(childId),
  );

  return (
    <div
      className={cn(
        "rounded-xs border bg-paper-solid px-2 py-1",
        id === justCreated ? "border-pigment-ochre" : "border-line-subtle",
      )}
    >
      <code className="text-ink-strong text-xs">{DOM_NODES[id].label}</code>
      {children.length > 0 && (
        <div className="mt-1 space-y-1 pl-3">
          {children.map((childId) => (
            <DomTree
              key={childId}
              id={childId}
              created={created}
              justCreated={justCreated}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/** 처음 렌더할 때 작업 루프가 Fiber를 beginWork, completeWork 순서로 순회하며 DOM 노드를 아래부터 만들어 가는 과정을 보여준다 */
export function FiberWorkLoopStepper() {
  const shouldReduceMotion = useReducedMotion();
  const { step, isFirst, isLast, isRunning, play, pause, goTo } = useStepPlayer(
    STEPS.length,
    STEP_INTERVAL_MS,
  );
  const [tab, setTab] = useState<Tab>("traversal");

  const current = STEPS[step];
  const orders = getOrders(step);
  const activeLine = getActiveLine(current);

  const created = new Set(
    STEPS.slice(0, step + 1)
      .filter(({ phase, id }) => phase === "complete" && id in DOM_NODES)
      .map(({ id }) => id),
  );
  const domRoots = DOM_ORDER.filter((id) => {
    const parent = DOM_NODES[id].parent;
    return created.has(id) && (parent === null || !created.has(parent));
  });
  const justCreated =
    current.phase === "complete" && current.id in DOM_NODES ? current.id : null;

  return (
    <div className="hanji space-y-4 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <div className="flex gap-1.5" role="tablist">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
            className={cn(
              "rounded-xs border px-3 py-1 text-xs transition-colors",
              tab === item.id
                ? "border-seal-line bg-seal-surface text-seal"
                : "border-line bg-paper text-ink-muted hover:border-ink-faint hover:text-ink-strong",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "traversal" ? (
        <div className="grid gap-4 sm:grid-cols-[3fr_2fr]">
          <section className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-ink-muted text-xs">Fiber 트리</p>
              <div className="flex gap-3 text-xs">
                <span className={PHASE_TEXT.begin}>beginWork 순서</span>
                <span className={PHASE_TEXT.complete}>completeWork 순서</span>
              </div>
            </div>
            <ul className="space-y-1">
              {NODES.map((node) => {
                const order = orders[node.id] ?? {};
                const isCurrent = node.id === current.id;
                return (
                  <li
                    key={node.id}
                    style={{ marginLeft: `${node.depth * 14}px` }}
                    className={cn(
                      "flex items-center gap-2 rounded-xs border px-2 py-1 transition-colors",
                      getRowClass(
                        isCurrent,
                        current.phase,
                        order.begin !== undefined,
                      ),
                    )}
                  >
                    <code className="text-xs">{node.label}</code>
                    <span className="text-[10px] text-ink-faint">
                      {KIND_LABEL[node.kind]}
                    </span>
                    <span className="ml-auto flex items-center gap-1 font-ubuntu-mono text-[10px]">
                      {isCurrent && (
                        <motion.span
                          layoutId="fiber-work-loop-pointer"
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.3,
                          }}
                          className="mr-1 text-seal"
                        >
                          workInProgress
                        </motion.span>
                      )}
                      {(["begin", "complete"] as const).map((phase) => (
                        <span
                          key={phase}
                          className={cn(
                            "flex size-5 items-center justify-center rounded-xs border",
                            order[phase] === undefined
                              ? "border-line-subtle text-transparent"
                              : cn(PHASE_BORDER[phase], PHASE_TEXT[phase]),
                          )}
                        >
                          {order[phase] ?? 0}
                        </span>
                      ))}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="space-y-2">
            <p className="font-semibold text-ink-muted text-xs">
              만들어진 DOM 노드
            </p>
            <div className="min-h-40 space-y-1.5">
              {domRoots.length === 0 ? (
                <p className="text-ink-faint text-xs">아직 없다</p>
              ) : (
                domRoots.map((id) => (
                  <DomTree
                    key={id}
                    id={id}
                    created={created}
                    justCreated={justCreated}
                  />
                ))
              )}
            </div>
          </section>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xs border border-line-subtle bg-paper-solid py-2 text-xs leading-5">
          <div className="shiki min-w-max">
            {CODE_LINES.map((line, index) => {
              const isActive = index === activeLine;
              return (
                <code
                  // biome-ignore lint/suspicious/noArrayIndexKey: 고정된 코드 줄 목록
                  key={index}
                  className={cn(
                    "block whitespace-pre border-l-2 px-3 font-mono",
                    isActive
                      ? cn(
                          "bg-paper-hover text-ink-strong",
                          PHASE_BORDER[current.phase],
                        )
                      : "border-transparent text-ink",
                  )}
                >
                  {line.tokens.length === 0
                    ? " "
                    : line.tokens.map(([text, light, dark], tokenIndex) => (
                        <span
                          // biome-ignore lint/suspicious/noArrayIndexKey: 고정된 토큰 목록
                          key={tokenIndex}
                          style={
                            {
                              color: light,
                              "--shiki-dark": dark,
                            } as CSSProperties
                          }
                        >
                          {text}
                        </span>
                      ))}
                </code>
              );
            })}
          </div>
        </div>
      )}

      <section
        className={cn(
          "min-h-24 space-y-1 rounded-xs border bg-paper-solid p-3",
          PHASE_BORDER[current.phase],
        )}
      >
        <p className="font-ubuntu-mono text-xs">
          <span className={PHASE_TEXT[current.phase]}>
            {PHASE_LABEL[current.phase]}
          </span>
          <span className="text-ink-strong">
            ({NODES.find((node) => node.id === current.id)?.label})
          </span>
        </p>
        <p className="text-ink text-xs leading-relaxed">{current.action}</p>
        <p className="text-ink-muted text-xs">다음: {current.move}</p>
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
