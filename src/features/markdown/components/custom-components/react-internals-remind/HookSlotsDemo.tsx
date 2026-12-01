import { useState } from "react";
import { cn } from "#/shared/lib/tailwind";

const STORED_SLOTS = [
  "useState(1)",
  "useState('WELCOME')",
  "useRef(null)",
  "useMemo(...)",
];

/** 조건부로 Hook을 호출하면 슬롯 위치가 어긋나는 모습을 보여준다 */
export function HookSlotsDemo() {
  const [hasCoupon, setHasCoupon] = useState(true);

  const calls = hasCoupon
    ? ["useState", "useState", "useRef", "useMemo"]
    : ["useState", "useRef", "useMemo"];

  return (
    <div className="space-y-4 rounded-lg border border-line-subtle bg-paper-raised p-5 text-xs">
      <label className="flex items-center gap-2 text-ink">
        <input
          type="checkbox"
          checked={hasCoupon}
          onChange={(e) => setHasCoupon(e.target.checked)}
        />
        <code>hasCoupon</code> (해제하면 <code>if</code> 안의 useState를
        건너뛴다)
      </label>

      <div className="grid grid-cols-[auto_1fr_1fr] items-center gap-x-3 gap-y-1.5 font-mono">
        <span />
        <span className="text-ink-muted">첫 렌더에 저장된 슬롯</span>
        <span className="text-ink-muted">이번 렌더의 호출</span>
        {STORED_SLOTS.map((slot, index) => {
          const call = calls[index];
          const isMismatch = call !== undefined && !slot.startsWith(call);
          return (
            <div key={slot} className="contents">
              <span className="text-ink-faint">#{index + 1}</span>
              <span className="rounded border border-line bg-paper px-2 py-1 text-ink">
                {slot}
              </span>
              <span
                className={cn(
                  "rounded border px-2 py-1",
                  call === undefined &&
                    "border-line-subtle border-dashed text-ink-faint",
                  call !== undefined &&
                    !isMismatch &&
                    "border-pigment-celadon text-pigment-celadon",
                  isMismatch && "border-seal-line bg-seal-surface text-seal",
                )}
              >
                {call === undefined ? "호출 없음" : `${call}()`}
                {isMismatch && " (다른 슬롯을 읽음)"}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
