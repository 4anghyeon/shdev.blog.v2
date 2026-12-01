import { cn } from "#/shared/lib/tailwind";

type BlockKind = "handler" | "render" | "commit" | "effect" | "browser";

type Block = { kind: BlockKind; label: string; grow: number };

const BLOCK_STYLE: Record<BlockKind, string> = {
  handler: "border-line bg-paper text-ink",
  render: "border-pigment-celadon bg-pigment-celadon/15 text-pigment-celadon",
  commit: "border-seal-line bg-seal-surface text-seal",
  effect: "border-pigment-indigo bg-pigment-indigo/10 text-pigment-indigo",
  browser:
    "border-pigment-ochre border-dashed bg-pigment-ochre/10 text-pigment-ochre",
};

const LEGEND: { kind: BlockKind; label: string }[] = [
  { kind: "render", label: "렌더" },
  { kind: "commit", label: "커밋" },
  { kind: "effect", label: "useEffect" },
  { kind: "browser", label: "브라우저 차례(입력, 페인트)" },
];

const ROWS: { title: string; tasks: Block[][] }[] = [
  {
    title: "클릭 (SyncLane)",
    tasks: [
      [
        { kind: "handler", label: "onClick", grow: 1 },
        { kind: "render", label: "동기 렌더", grow: 2 },
        { kind: "commit", label: "커밋", grow: 1 },
        { kind: "effect", label: "Effect", grow: 1 },
      ],
      [{ kind: "browser", label: "페인트", grow: 1 }],
    ],
  },
  {
    title: "트랜지션",
    tasks: [
      [{ kind: "render", label: "5ms", grow: 1 }],
      [{ kind: "browser", label: "입력", grow: 1 }],
      [{ kind: "render", label: "5ms", grow: 1 }],
      [{ kind: "browser", label: "페인트", grow: 1 }],
      [
        { kind: "render", label: "5ms", grow: 1 },
        { kind: "commit", label: "커밋", grow: 1 },
      ],
      [{ kind: "browser", label: "페인트", grow: 1 }],
      [{ kind: "effect", label: "Effect", grow: 1 }],
    ],
  },
];

/** 클릭과 트랜지션 업데이트가 태스크 단위로 어떻게 나뉘는지 비교한다 */
export function CommitTimeline() {
  return (
    <div className="space-y-5 rounded-lg border border-line-subtle bg-paper-raised p-5 text-xs">
      {ROWS.map((row) => (
        <div key={row.title}>
          <p className="mb-2 font-semibold text-ink-strong">{row.title}</p>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {row.tasks.map((task, taskIndex) => (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: 고정된 정적 데이터
                key={taskIndex}
                className="flex min-w-fit flex-1 gap-0.5 rounded-md border border-line-subtle p-1"
              >
                {task.map((block, blockIndex) => (
                  <span
                    // biome-ignore lint/suspicious/noArrayIndexKey: 고정된 정적 데이터
                    key={blockIndex}
                    style={{ flexGrow: block.grow }}
                    className={cn(
                      "whitespace-nowrap rounded border px-2 py-1.5 text-center font-medium",
                      BLOCK_STYLE[block.kind],
                    )}
                  >
                    {block.label}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="flex flex-wrap gap-3 border-line-subtle border-t pt-3">
        {LEGEND.map((item) => (
          <span
            key={item.kind}
            className="flex items-center gap-1.5 text-ink-muted"
          >
            <span
              className={cn("size-3 rounded-sm border", BLOCK_STYLE[item.kind])}
            />
            {item.label}
          </span>
        ))}
        <span className="text-ink-muted">
          테두리 한 칸 = 자바스크립트 태스크 하나
        </span>
      </div>
    </div>
  );
}
