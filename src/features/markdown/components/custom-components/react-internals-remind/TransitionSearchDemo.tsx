import { memo, useState, useTransition } from "react";
import { DiagramPanel } from "#/features/markdown/components/custom-components/DiagramPanel";

const ITEM_COUNT = 200;
const ITEM_RENDER_MS = 1.5;

/** 지정한 시간 동안 메인 스레드를 점유한다 */
function blockMainThread(ms: number) {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // 무거운 렌더를 흉내 내려고 일부러 비워 둔다
  }
}

/** 렌더할 때마다 일부러 시간을 소모해 무거운 컴포넌트를 흉내 낸다 */
function SlowProductItem({ index, filter }: { index: number; filter: string }) {
  blockMainThread(ITEM_RENDER_MS);

  return (
    <li className="truncate border-line-subtle border-b py-1 text-ink text-xs">
      "{filter}" 검색 결과 상품 {index + 1}
    </li>
  );
}

const SlowProductList = memo(function SlowProductList({
  filter,
}: {
  filter: string;
}) {
  if (!filter) {
    return (
      <p className="py-6 text-center text-ink-faint text-xs">
        검색어를 빠르게 입력해 보자
      </p>
    );
  }

  return (
    <ul>
      {Array.from({ length: ITEM_COUNT }, (_, index) => (
        <SlowProductItem
          // biome-ignore lint/suspicious/noArrayIndexKey: 순서가 고정된 데모 목록
          key={index}
          index={index}
          filter={filter}
        />
      ))}
    </ul>
  );
});

/** 같은 무거운 목록을 트랜지션 사용 여부에 따라 비교해 보는 검색창 */
export function TransitionSearchDemo() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("");
  const [withTransition, setWithTransition] = useState(true);
  const [isPending, startTransition] = useTransition();

  const handleChange = (value: string) => {
    setQuery(value);
    if (withTransition) {
      startTransition(() => setFilter(value));
    } else {
      setFilter(value);
    }
  };

  return (
    <DiagramPanel className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-ink text-xs">
          <input
            type="checkbox"
            checked={withTransition}
            onChange={(e) => setWithTransition(e.target.checked)}
          />
          setFilter를 startTransition으로 감싸기
        </label>
        <span className="font-ubuntu-mono text-ink-faint text-xs">
          상품 {ITEM_COUNT}개, 개당 {ITEM_RENDER_MS}ms
        </span>
      </div>

      <div className="flex items-center gap-3">
        <input
          value={query}
          onChange={(e) => handleChange(e.target.value)}
          placeholder="상품 검색"
          className="w-full rounded-xs border border-line bg-background px-3 py-2 text-ink-strong outline-none focus:border-ink-faint"
        />
        <span
          className={
            isPending
              ? "shrink-0 text-pigment-ochre text-xs"
              : "shrink-0 text-xs opacity-0"
          }
        >
          검색 중
        </span>
      </div>

      <div
        className={
          isPending
            ? "max-h-48 overflow-y-auto opacity-50 transition-opacity"
            : "max-h-48 overflow-y-auto"
        }
      >
        <SlowProductList filter={filter} />
      </div>
    </DiagramPanel>
  );
}
