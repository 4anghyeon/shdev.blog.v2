import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "#/shared/lib/tailwind";

type TreeName = "A" | "B";
type Role = "current" | "workInProgress" | "previous";
type Version = "v1" | "v2";

type TreeState = {
  role: Role;
  version: Version;
  builtCount: number;
};

type Step = {
  title: string;
  rootPointsTo: TreeName;
  trees: Record<TreeName, TreeState>;
};

const TREE_NODES: Record<Version, { label: string; depth: number }[]> = {
  v1: [
    { label: "ProductList", depth: 0 },
    { label: "ul", depth: 1 },
    { label: "ProductItem p1", depth: 2 },
    { label: "ProductItem p2", depth: 2 },
  ],
  v2: [
    { label: "ProductList", depth: 0 },
    { label: "ul", depth: 1 },
    { label: "ProductItem p1", depth: 2 },
    { label: "ProductItem p2", depth: 2 },
    { label: "ProductItem p3", depth: 2 },
  ],
};

const SCREEN_ITEMS: Record<Version, string[]> = {
  v1: ["무선 키보드", "무선 마우스"],
  v2: ["무선 키보드", "무선 마우스", "USB 허브"],
};

const STEPS: Step[] = [
  {
    title: "업데이트 전",
    rootPointsTo: "A",
    trees: {
      A: { role: "current", version: "v1", builtCount: 4 },
      B: { role: "previous", version: "v1", builtCount: 4 },
    },
  },
  {
    title: "렌더 시작",
    rootPointsTo: "A",
    trees: {
      A: { role: "current", version: "v1", builtCount: 4 },
      B: { role: "workInProgress", version: "v2", builtCount: 1 },
    },
  },
  {
    title: "렌더 진행 중",
    rootPointsTo: "A",
    trees: {
      A: { role: "current", version: "v1", builtCount: 4 },
      B: { role: "workInProgress", version: "v2", builtCount: 3 },
    },
  },
  {
    title: "렌더 완료",
    rootPointsTo: "A",
    trees: {
      A: { role: "current", version: "v1", builtCount: 4 },
      B: { role: "workInProgress", version: "v2", builtCount: 5 },
    },
  },
  {
    title: "커밋",
    rootPointsTo: "B",
    trees: {
      A: { role: "previous", version: "v1", builtCount: 4 },
      B: { role: "current", version: "v2", builtCount: 5 },
    },
  },
  {
    title: "다음 업데이트",
    rootPointsTo: "B",
    trees: {
      A: { role: "workInProgress", version: "v2", builtCount: 2 },
      B: { role: "current", version: "v2", builtCount: 5 },
    },
  },
];

const STEP_INTERVAL_MS = 2200;

const ROLE_LABEL: Record<Role, string> = {
  current: "current",
  workInProgress: "workInProgress",
  previous: "대기",
};

/** 노드가 이미 처리됐는지와 트리 역할에 따라 노드의 투명도를 정한다 */
function getNodeOpacity(role: Role, isBuilt: boolean) {
  if (!isBuilt) return 0.25;
  if (role === "previous") return 0.5;
  return 1;
}

/** 트리 한 벌을 역할과 작업 진행 정도에 맞춰 보여준다 */
function TreeBuffer({
  name,
  state,
  animate,
}: {
  name: TreeName;
  state: TreeState;
  animate: boolean;
}) {
  const nodes = TREE_NODES[state.version];
  const isCurrent = state.role === "current";
  const isWorking = state.role === "workInProgress";

  return (
    <section
      className={cn(
        "min-w-0 rounded-xs border p-2 transition-colors sm:p-3",
        isCurrent && "border-seal-line bg-seal-surface",
        isWorking && "border-pigment-indigo bg-paper-solid",
        state.role === "previous" && "border-line-subtle bg-paper-solid",
      )}
    >
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className="font-semibold text-ink-strong text-xs">
          트리 {name}
        </span>
        <span
          className={cn(
            "rounded-xs border px-1.5 py-0.5 font-ubuntu-mono text-[11px]",
            isCurrent && "border-seal-line text-seal",
            isWorking && "border-pigment-indigo text-pigment-indigo",
            state.role === "previous" && "border-line-subtle text-ink-faint",
          )}
        >
          {ROLE_LABEL[state.role]}
        </span>
      </div>
      <ul className="min-h-[164px] space-y-1.5">
        {nodes.map((node, index) => {
          const isBuilt = index < state.builtCount;
          return (
            <li
              key={node.label}
              style={{ paddingLeft: node.depth * 10 }}
              className="h-7"
            >
              <motion.span
                initial={false}
                animate={{ opacity: getNodeOpacity(state.role, isBuilt) }}
                transition={{ duration: animate ? 0.3 : 0 }}
                className={cn(
                  "inline-block max-w-full truncate rounded-xs border px-1.5 py-1 font-ubuntu-mono text-[11px]",
                  isBuilt
                    ? "border-line bg-paper-solid text-ink"
                    : "border-line-subtle text-ink-faint",
                )}
              >
                {node.label}
              </motion.span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** 이중 버퍼링으로 두 Fiber 트리가 번갈아 쓰이는 과정을 자동 재생과 단계 이동으로 보여준다 */
export function FiberDoubleTree() {
  const containerRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(containerRef, { amount: 0.4 });
  const shouldReduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const current = STEPS[step];
  const screenVersion = current.trees[current.rootPointsTo].version;
  const isAutoPlaying = isPlaying && isInView && !shouldReduceMotion;
  const animate = !shouldReduceMotion;

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = setInterval(
      () => setStep((prev) => (prev + 1) % STEPS.length),
      STEP_INTERVAL_MS,
    );
    return () => clearInterval(timer);
  }, [isAutoPlaying]);

  const goTo = (next: number) => {
    setIsPlaying(false);
    setStep((next + STEPS.length) % STEPS.length);
  };

  const controlClass =
    "hanji flex items-center justify-center rounded-xs border border-line bg-paper p-1.5 text-ink transition-colors hover:border-ink-faint hover:bg-paper-hover hover:text-ink-strong";

  return (
    <div
      ref={containerRef}
      className="hanji space-y-4 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5"
    >
      <div className="space-y-1">
        <div className="flex justify-center">
          <span className="rounded-xs border border-line bg-paper-solid px-3 py-1.5 font-ubuntu-mono text-ink-strong text-xs">
            FiberRoot
          </span>
        </div>
        <div className="grid h-7 grid-cols-2 gap-3">
          {(["A", "B"] as const).map((name) => (
            <div key={name} className="flex items-center justify-center">
              {current.rootPointsTo === name && (
                <motion.span
                  layoutId="fiber-double-tree-root-pointer"
                  transition={{ duration: animate ? 0.45 : 0 }}
                  className="flex items-center gap-1 text-seal text-xs"
                >
                  <ArrowDown className="size-4" />
                  <code>root.current</code>
                </motion.span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 items-start gap-3">
        <TreeBuffer name="A" state={current.trees.A} animate={animate} />
        <TreeBuffer name="B" state={current.trees.B} animate={animate} />
      </div>

      <section className="rounded-xs border border-line bg-paper-solid p-3">
        <p className="mb-2 font-semibold text-ink-muted text-xs">
          화면에 보이는 결과 (트리 {current.rootPointsTo})
        </p>
        <ul className="min-h-22 space-y-1">
          <AnimatePresence initial={false}>
            {SCREEN_ITEMS[screenVersion].map((item) => (
              <motion.li
                key={item}
                initial={animate ? { opacity: 0 } : false}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: animate ? 0.3 : 0 }}
                className="rounded-xs border border-line-subtle px-2 py-1 text-ink text-xs"
              >
                {item}
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className={controlClass}
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? "일시정지" : "재생"}
          >
            {isPlaying ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </button>
          <button
            type="button"
            className={controlClass}
            onClick={() => goTo(step - 1)}
            aria-label="이전 단계"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            className={controlClass}
            onClick={() => goTo(step + 1)}
            aria-label="다음 단계"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>

        <span className="min-w-0 flex-1 truncate text-center text-ink-muted text-xs">
          {step + 1}. {current.title}
        </span>

        <div className="flex items-center gap-1.5">
          {STEPS.map((item, index) => (
            <button
              key={item.title}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`${index + 1}단계: ${item.title}`}
              className={cn(
                "size-2.5 rounded-full border transition-colors",
                index === step
                  ? "border-seal bg-seal"
                  : "border-line bg-paper-solid hover:border-ink-faint",
              )}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
