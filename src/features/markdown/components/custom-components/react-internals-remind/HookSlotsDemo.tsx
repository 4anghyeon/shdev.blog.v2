import { type CSSProperties, useState } from "react";
import { cn } from "#/shared/lib/tailwind";

type RenderKind = "first" | "next";
type Mark = "plain" | "match" | "mismatch" | "unused" | "skipped";

type LineBadge = { label: string; mark: Mark };

type StoredHook = {
  value: string;
  owner: string;
  receiver: string;
  mark: Mark;
};

type VariableRow = { label: string; value: string; mark: Mark };

/** shiki로 미리 하이라이팅한 토큰. [글자, 라이트 테마 색, 다크 테마 색] */
type CodeToken = [text: string, light: string, dark: string];

const CODE_LINES: CodeToken[][] = [
  [
    ["function", "#0991B6", "#569CD6"],
    [" ", "#002339", "#E6E6E6"],
    ["SearchBox", "#7EB233", "#DCDCAA"],
    ["({ ", "#002339", "#E6E6E6"],
    ["showFilter", "#B1108E", "#9CDCFE"],
    [" }) {", "#002339", "#E6E6E6"],
  ],
  [
    ["  ", "#002339", "#E6E6E6"],
    ["const", "#0991B6", "#569CD6"],
    [" [", "#002339", "#E6E6E6"],
    ["query", "#2F86D2", "#9CDCFE"],
    [", ", "#002339", "#E6E6E6"],
    ["setQuery", "#2F86D2", "#9CDCFE"],
    ["] ", "#002339", "#E6E6E6"],
    ["=", "#7B30D0", "#D4D4D4"],
    [" ", "#002339", "#E6E6E6"],
    ["useState", "#7EB233", "#DCDCAA"],
    ["(", "#002339", "#E6E6E6"],
    ["''", "#A44185", "#CE9178"],
    [");", "#002339", "#E6E6E6"],
  ],
  [
    ["  ", "#002339", "#E6E6E6"],
    ["if", "#7B30D0", "#C586C0"],
    [" (", "#002339", "#E6E6E6"],
    ["showFilter", "#2F86D2", "#9CDCFE"],
    [") {", "#002339", "#E6E6E6"],
  ],
  [
    ["    ", "#002339", "#E6E6E6"],
    ["const", "#0991B6", "#569CD6"],
    [" [", "#002339", "#E6E6E6"],
    ["filter", "#2F86D2", "#9CDCFE"],
    [", ", "#002339", "#E6E6E6"],
    ["setFilter", "#2F86D2", "#9CDCFE"],
    ["] ", "#002339", "#E6E6E6"],
    ["=", "#7B30D0", "#D4D4D4"],
    [" ", "#002339", "#E6E6E6"],
    ["useState", "#7EB233", "#DCDCAA"],
    ["(", "#002339", "#E6E6E6"],
    ["''", "#A44185", "#CE9178"],
    [");", "#002339", "#E6E6E6"],
  ],
  [["  }", "#002339", "#E6E6E6"]],
  [
    ["  ", "#002339", "#E6E6E6"],
    ["const", "#0991B6", "#569CD6"],
    [" [", "#002339", "#E6E6E6"],
    ["page", "#2F86D2", "#9CDCFE"],
    [", ", "#002339", "#E6E6E6"],
    ["setPage", "#2F86D2", "#9CDCFE"],
    ["] ", "#002339", "#E6E6E6"],
    ["=", "#7B30D0", "#D4D4D4"],
    [" ", "#002339", "#E6E6E6"],
    ["useState", "#7EB233", "#DCDCAA"],
    ["(", "#002339", "#E6E6E6"],
    ["1", "#174781", "#B5CEA8"],
    [");", "#002339", "#E6E6E6"],
  ],
  [
    ["  ", "#002339", "#E6E6E6"],
    ["// ...", "#357B42", "#6A9955"],
  ],
  [["}", "#002339", "#E6E6E6"]],
];

const RENDERS: Record<
  RenderKind,
  {
    tab: string;
    badges: Record<number, LineBadge>;
    hooks: StoredHook[];
    variables: VariableRow[];
    summary: string;
    error?: string;
  }
> = {
  first: {
    tab: "이전 렌더 (showFilter가 true)",
    badges: {
      1: { label: "1번째", mark: "plain" },
      3: { label: "2번째", mark: "plain" },
      5: { label: "3번째", mark: "plain" },
    },
    hooks: [
      { value: '"무선 키"', owner: "query", receiver: "query", mark: "plain" },
      { value: '"무선"', owner: "filter", receiver: "filter", mark: "plain" },
      { value: "3", owner: "page", receiver: "page", mark: "plain" },
    ],
    variables: [
      { label: "query", value: '"무선 키"', mark: "plain" },
      { label: "filter", value: '"무선"', mark: "plain" },
      { label: "page", value: "3", mark: "plain" },
    ],
    summary:
      "useState를 세 번 호출했다. React는 이 값들을 변수 이름 없이, 호출된 순서대로만 기억해 둔다.",
  },
  next: {
    tab: "리렌더 (showFilter가 false)",
    badges: {
      1: { label: "1번째", mark: "match" },
      3: { label: "건너뜀", mark: "skipped" },
      5: { label: "2번째", mark: "mismatch" },
    },
    hooks: [
      { value: '"무선 키"', owner: "query", receiver: "query", mark: "match" },
      { value: '"무선"', owner: "filter", receiver: "page", mark: "mismatch" },
      { value: "3", owner: "page", receiver: "없음", mark: "unused" },
    ],
    variables: [
      { label: "query", value: '"무선 키"', mark: "match" },
      { label: "filter", value: "만들어지지 않음", mark: "skipped" },
      { label: "page", value: '"무선"', mark: "mismatch" },
    ],
    summary:
      'filter의 useState를 건너뛰자 page의 useState가 두 번째 호출이 됐다. React는 두 번째로 기억해 둔 값을 돌려주니, 숫자여야 할 page에 filter의 값 "무선"이 들어간다. 컴포넌트 호출이 끝나면 React는 Hook 호출이 이전보다 하나 적다는 걸 알아차리고 에러를 던진다. 이 렌더는 화면에 반영되지 못한다.',
    error: "Error: Rendered fewer hooks than expected.",
  },
};

const MARK_CLASS: Record<Mark, string> = {
  plain: "border-line text-ink",
  match: "border-pigment-celadon text-pigment-celadon",
  mismatch: "border-seal-line bg-seal-surface text-seal",
  unused: "border-pigment-ochre border-dashed text-pigment-ochre",
  skipped: "border-line-subtle border-dashed text-ink-faint",
};

/** 조건문 안의 Hook을 건너뛰면 그 뒤 Hook이 다른 Hook의 값을 받는 모습을 이전 렌더와 비교해 보여준다 */
export function HookSlotsDemo() {
  const [kind, setKind] = useState<RenderKind>("first");
  const render = RENDERS[kind];

  return (
    <div className="hanji space-y-4 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <div className="flex flex-wrap gap-1.5 text-xs">
        {(["first", "next"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setKind(item)}
            className={cn(
              "rounded-xs border px-2.5 py-1 transition-colors",
              kind === item
                ? "border-ink-strong bg-paper-solid text-ink-strong"
                : "border-line-subtle text-ink-faint hover:text-ink",
            )}
          >
            {RENDERS[item].tab}
          </button>
        ))}
      </div>

      <section className="space-y-2">
        <p className="font-semibold text-ink-muted text-xs">
          코드 (왼쪽 배지는 몇 번째 Hook 호출인지)
        </p>
        <div className="overflow-x-auto rounded-xs border border-line-subtle bg-paper-solid py-2 text-xs leading-6">
          <div className="shiki min-w-max">
            {CODE_LINES.map((tokens, index) => {
              const badge = render.badges[index];
              return (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: 고정된 코드 줄 목록
                  key={index}
                  className="flex items-center gap-2 px-2"
                >
                  <span className="flex w-12 shrink-0 justify-end">
                    {badge && (
                      <span
                        className={cn(
                          "rounded-xs border px-1.5 text-[10px] leading-4",
                          MARK_CLASS[badge.mark],
                        )}
                      >
                        {badge.label}
                      </span>
                    )}
                  </span>
                  <code
                    className={cn(
                      "whitespace-pre font-mono transition-opacity",
                      badge?.mark === "skipped" && "opacity-40",
                    )}
                  >
                    {tokens.map(([text, light, dark], tokenIndex) => (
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
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="space-y-2">
          <p className="font-semibold text-ink-muted text-xs">
            React가 기억해 둔 값 (호출 순서대로)
          </p>
          <ol className="space-y-1.5 text-xs">
            {render.hooks.map((hook, index) => (
              <li
                key={hook.owner}
                className={cn(
                  "flex items-center gap-2 rounded-xs border bg-paper-solid px-2.5 py-1.5 transition-colors",
                  MARK_CLASS[hook.mark],
                )}
              >
                <span className="font-semibold text-ink-strong">
                  {index + 1}번째
                </span>
                <code className="text-ink-strong">{hook.value}</code>
                <span className="ml-auto">받은 변수: {hook.receiver}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="space-y-2">
          <p className="font-semibold text-ink-muted text-xs">
            컴포넌트 안에서 각 변수에 들어간 값
          </p>
          <div className="space-y-1.5 text-xs">
            {render.variables.map((row) => (
              <div
                key={row.label}
                className={cn(
                  "flex items-center justify-between rounded-xs border bg-paper-solid px-2.5 py-1.5 transition-colors",
                  MARK_CLASS[row.mark],
                )}
              >
                <code className="text-ink-strong">{row.label}</code>
                <code className="font-semibold">{row.value}</code>
              </div>
            ))}
          </div>
        </section>
      </div>

      <section
        className={cn(
          "min-h-40 space-y-1.5 rounded-xs border bg-paper-solid p-3 sm:min-h-28",
          render.error ? "border-seal-line" : "border-line",
        )}
      >
        <p className="text-ink text-xs leading-relaxed">{render.summary}</p>
        {render.error && (
          <p className="font-ubuntu-mono text-seal text-xs">{render.error}</p>
        )}
      </section>
    </div>
  );
}
