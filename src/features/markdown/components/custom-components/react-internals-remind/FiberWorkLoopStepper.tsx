import { useState } from "react";
import { cn } from "#/shared/lib/tailwind";
import { StepControls } from "./StepControls";

const NODES = [
  { id: "search-box", label: "SearchBox", depth: 0 },
  { id: "section", label: "section", depth: 1 },
  { id: "input", label: "input", depth: 2 },
  { id: "ul", label: "ul", depth: 2 },
  { id: "item-1", label: "ProductItem p1", depth: 3 },
  { id: "item-2", label: "ProductItem p2", depth: 3 },
];

type Phase = "begin" | "complete";

const STEPS: [Phase, string][] = [
  ["begin", "search-box"],
  ["begin", "section"],
  ["begin", "input"],
  ["complete", "input"],
  ["begin", "ul"],
  ["begin", "item-1"],
  ["complete", "item-1"],
  ["begin", "item-2"],
  ["complete", "item-2"],
  ["complete", "ul"],
  ["complete", "section"],
  ["complete", "search-box"],
];

const NEXT_MOVE: Record<string, string> = {
  "begin:search-box": "child로 내려간다",
  "begin:section": "child로 내려간다",
  "begin:input": "자식이 없어 바로 complete",
  "complete:input": "sibling으로 이동",
  "begin:ul": "child로 내려간다",
  "begin:item-1": "자식이 없어 바로 complete",
  "complete:item-1": "sibling으로 이동",
  "begin:item-2": "자식이 없어 바로 complete",
  "complete:item-2": "형제가 없어 return으로 올라간다",
  "complete:ul": "return으로 올라간다",
  "complete:section": "return으로 올라간다",
  "complete:search-box": "작업 끝, 커밋 준비 완료",
};

/** performUnitOfWork가 파이버를 begin/complete 순서로 순회하는 과정을 단계별로 보여준다 */
export function FiberWorkLoopStepper() {
  const [step, setStep] = useState(0);
  const [phase, nodeId] = STEPS[step];

  const isCompleted = (id: string) =>
    STEPS.slice(0, step + 1).some(([p, n]) => p === "complete" && n === id);

  const getNodeClass = (id: string) => {
    if (id === nodeId && phase === "begin") {
      return "border-pigment-celadon bg-pigment-celadon/15 text-ink-strong";
    }
    if (id === nodeId) {
      return "border-pigment-ochre bg-pigment-ochre/15 text-ink-strong";
    }
    if (isCompleted(id)) {
      return "border-line-subtle text-ink-faint line-through";
    }
    return "border-line text-ink";
  };

  return (
    <div className="space-y-4 rounded-lg border border-line-subtle bg-paper-raised p-5 text-sm">
      <div className="grid gap-4 md:grid-cols-[1fr_auto]">
        <ul className="space-y-1.5 font-mono text-xs">
          {NODES.map((node) => (
            <li
              key={node.id}
              style={{ marginLeft: node.depth * 20 }}
              className={cn(
                "w-fit rounded border px-2.5 py-1 transition-colors",
                getNodeClass(node.id),
              )}
            >
              {node.label}
            </li>
          ))}
        </ul>

        <div className="space-y-2 text-xs md:w-56">
          <p>
            <span
              className={cn(
                "rounded px-1.5 py-0.5 font-mono font-semibold",
                phase === "begin"
                  ? "bg-pigment-celadon/15 text-pigment-celadon"
                  : "bg-pigment-ochre/15 text-pigment-ochre",
              )}
            >
              {phase === "begin" ? "beginWork" : "completeWork"}
            </span>
          </p>
          <p className="text-ink leading-relaxed">
            {NEXT_MOVE[`${phase}:${nodeId}`]}
          </p>
          <p className="text-ink-muted leading-relaxed">
            React는 이 단계와 다음 단계 사이 어디서든 멈출 수 있다.
          </p>
        </div>
      </div>

      <StepControls step={step} total={STEPS.length} onChange={setStep} />
    </div>
  );
}
