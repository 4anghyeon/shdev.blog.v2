import { DiagramPanel } from "#/features/markdown/components/custom-components/DiagramPanel";
import { cn } from "#/shared/lib/tailwind";

type MarkNode = {
  name: string;
  lanes: string | null;
  childLanes: string | null;
};

const APP: MarkNode = { name: "App", lanes: null, childLanes: "SyncLane" };
const HEADER: MarkNode = { name: "Header", lanes: null, childLanes: null };
const LOGO: MarkNode = { name: "Logo", lanes: null, childLanes: null };
const SEARCH_BOX: MarkNode = {
  name: "SearchBox",
  lanes: "SyncLane",
  childLanes: null,
};

type MarkRowProps = {
  field: string;
  value: string | null;
};

/** Fiber 필드 하나와 그 값을 한 줄로 보여준다. 값이 없으면 비어 있다고 표시한다 */
function MarkRow({ field, value }: MarkRowProps) {
  return (
    <div className="flex items-center justify-between gap-2 text-xs">
      <code className="text-ink-muted">{field}</code>
      {value ? (
        <code className="rounded-xs bg-seal-wash px-1 text-seal">{value}</code>
      ) : (
        <span className="text-ink-faint">비어 있음</span>
      )}
    </div>
  );
}

/** Fiber 하나의 이름과 lanes, childLanes 값을 카드로 보여준다 */
function MarkCard({ node }: { node: MarkNode }) {
  const isMarked = node.lanes !== null || node.childLanes !== null;

  return (
    <div
      className={cn(
        "w-full max-w-48 space-y-1 rounded-xs border bg-background px-3 py-2",
        isMarked ? "border-seal-line" : "border-transparent",
      )}
    >
      <p className="mb-1.5 font-semibold text-ink-strong">
        <code>{node.name}</code>
      </p>
      <MarkRow field="lanes" value={node.lanes} />
      <MarkRow field="childLanes" value={node.childLanes} />
    </div>
  );
}

/** 세로 연결선 */
function VerticalLine() {
  return <div className="mx-auto h-4 w-px bg-line" />;
}

/** SearchBox에서 업데이트가 일어났을 때 Fiber 트리에 남는 lanes, childLanes 표시를 보여준다 */
export function LaneMarkTree() {
  return (
    <DiagramPanel className="space-y-0">
      <div className="flex justify-center">
        <MarkCard node={APP} />
      </div>
      <VerticalLine />
      <div className="mx-auto h-px w-1/2 bg-line" />
      <div className="grid grid-cols-2">
        <div className="flex flex-col items-center px-1.5">
          <VerticalLine />
          <MarkCard node={HEADER} />
          <VerticalLine />
          <MarkCard node={LOGO} />
        </div>
        <div className="flex flex-col items-center px-1.5">
          <VerticalLine />
          <MarkCard node={SEARCH_BOX} />
          <p className="mt-2 text-center text-ink-muted text-xs">
            여기서 setQuery 호출
          </p>
        </div>
      </div>
    </DiagramPanel>
  );
}
