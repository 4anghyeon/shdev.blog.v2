import { type ReactNode, useState } from "react";
import { cn } from "#/shared/lib/tailwind";

type LaneGroup = {
  name: string;
  bits: number[];
  cellClass: string;
  textClass: string;
  when: string;
};

const LANE_GROUPS: LaneGroup[] = [
  {
    name: "SyncLane",
    bits: [1],
    cellClass: "border-seal",
    textClass: "text-seal",
    when: "클릭, 입력, 키보드 같은 이산 이벤트",
  },
  {
    name: "InputContinuousLane",
    bits: [3],
    cellClass: "border-pigment-ochre",
    textClass: "text-pigment-ochre",
    when: "mousemove, scroll 같은 연속 이벤트",
  },
  {
    name: "DefaultLane",
    bits: [5],
    cellClass: "border-pigment-indigo",
    textClass: "text-pigment-indigo",
    when: "이벤트 밖의 업데이트 (setTimeout, fetch 이후 등)",
  },
  {
    name: "TransitionLanes",
    bits: Array.from({ length: 14 }, (_, index) => index + 8),
    cellClass: "border-pigment-celadon",
    textClass: "text-pigment-celadon",
    when: "startTransition 안의 업데이트",
  },
  {
    name: "IdleLane",
    bits: [28],
    cellClass: "border-ink-muted",
    textClass: "text-ink-muted",
    when: "급하지 않은 작업",
  },
];

const TOTAL_LANES = 31;
const VIEW_BITS = 10;
const VIEW_MASK = (1 << VIEW_BITS) - 1;
const INITIAL_LANES = (1 << 1) | (1 << 8);

const LOW_LANE_NAMES: Record<number, string> = {
  0: "SyncHydrationLane",
  1: "SyncLane",
  2: "InputContinuousHydrationLane",
  3: "InputContinuousLane",
  4: "DefaultHydrationLane",
  5: "DefaultLane",
  6: "GestureLane",
  7: "TransitionHydrationLane",
  8: "TransitionLane1",
  9: "TransitionLane2",
};

type Zone = "upper" | "pivot" | "lower";

const ZONE_LEGEND: { zone: Zone; label: string }[] = [
  { zone: "upper", label: "위쪽" },
  { zone: "pivot", label: "가장 오른쪽 1 (기준 칸)" },
  { zone: "lower", label: "아래쪽" },
];

const ZONE_CLASS: Record<Zone, string> = {
  upper: "border-line text-ink",
  pivot: "border-seal bg-seal-surface font-semibold text-seal",
  lower: "border-pigment-indigo text-pigment-indigo",
};

/** 비트 위치에 해당하는 Lane 그룹을 찾는다 */
function findGroup(bit: number) {
  return LANE_GROUPS.find((group) => group.bits.includes(bit));
}

/** 기준 칸(가장 오른쪽 1비트)과 비교해 비트가 속한 구역을 구한다 */
function getZone(bit: number, pivot: number): Zone {
  if (pivot < 0 || bit > pivot) {
    return "upper";
  }
  if (bit === pivot) {
    return "pivot";
  }
  return "lower";
}

/** 값에서 bit번째 비트가 켜져 있는지 확인한다 */
function isSet(value: number, bit: number) {
  return (value & (1 << bit)) !== 0;
}

const VIEW_BIT_ORDER = Array.from(
  { length: VIEW_BITS },
  (_, index) => VIEW_BITS - 1 - index,
);

type BitRowProps = {
  value: number;
  pivot: number;
  isResult?: boolean;
  onToggle?: (bit: number) => void;
};

/** 하위 10비트를 구역 색을 입힌 칸으로 보여준다 */
function BitRow({ value, pivot, isResult = false, onToggle }: BitRowProps) {
  return (
    <div className="grid max-w-md grid-cols-10 gap-0.5 font-ubuntu-mono text-xs sm:gap-1">
      {VIEW_BIT_ORDER.map((bit) => {
        const on = isSet(value, bit);
        const zoneClass =
          isResult && !on
            ? "border-line-subtle text-ink-faint"
            : ZONE_CLASS[getZone(bit, pivot)];
        const cellClass = cn(
          "flex h-7 items-center justify-center rounded-xs border bg-paper-solid",
          zoneClass,
        );

        if (onToggle) {
          return (
            <button
              key={bit}
              type="button"
              aria-label={`${bit}번 비트 바꾸기`}
              onClick={() => onToggle(bit)}
              className={cn(cellClass, "cursor-pointer hover:bg-paper-hover")}
            >
              {on ? 1 : 0}
            </button>
          );
        }

        return (
          <span key={bit} className={cellClass}>
            {on ? 1 : 0}
          </span>
        );
      })}
    </div>
  );
}

type StepRowProps = {
  index: number;
  title: string;
  description: string;
  children: ReactNode;
};

/** 계산 한 단계를 번호, 제목, 비트 칸, 설명으로 보여준다 */
function StepRow({ index, title, description, children }: StepRowProps) {
  return (
    <li className="space-y-1.5">
      <p className="text-ink-strong text-xs">
        <span className="mr-1.5 font-ubuntu-mono text-ink-muted">{index}.</span>
        {title}
      </p>
      {children}
      <p className="text-ink-muted text-xs leading-relaxed">{description}</p>
    </li>
  );
}

/** 31비트 정수 안에서 각 Lane의 위치와, lanes & -lanes로 가장 급한 Lane을 고르는 과정을 보여준다 */
export function LaneBitsDiagram() {
  const [lanes, setLanes] = useState(INITIAL_LANES);

  const inverted = ~lanes & VIEW_MASK;
  const negated = -lanes & VIEW_MASK;
  const highest = lanes & -lanes;
  const pivot = highest === 0 ? -1 : 31 - Math.clz32(highest);

  const cells = Array.from(
    { length: TOTAL_LANES },
    (_, index) => TOTAL_LANES - 1 - index,
  );

  const toggleBit = (bit: number) => {
    setLanes((prev) => prev ^ (1 << bit));
  };

  const resultLabel =
    pivot < 0
      ? "고를 Lane이 없다"
      : `${LOW_LANE_NAMES[pivot]} (${pivot}번 비트)`;

  return (
    <div className="hanji space-y-5 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <section className="space-y-2">
        <p className="font-semibold text-ink-muted text-xs">
          31비트 정수 하나에 담긴 Lane
        </p>
        <div className="flex gap-px">
          {cells.map((bit) => {
            const group = findGroup(bit);
            return (
              <span
                key={bit}
                className={cn(
                  "h-6 min-w-0 flex-1 rounded-xs bg-paper-solid",
                  group
                    ? cn("border-2", group.cellClass)
                    : "border border-line-subtle",
                )}
              />
            );
          })}
        </div>
        <div className="flex justify-between text-ink-muted text-xs">
          <span>30번 비트: 덜 급함</span>
          <span>0번 비트: 더 급함</span>
        </div>
        <ul className="space-y-1 pt-1 text-xs">
          {LANE_GROUPS.map((group) => (
            <li key={group.name} className="flex flex-wrap gap-x-2">
              <span
                className={cn(
                  "font-semibold font-ubuntu-mono",
                  group.textClass,
                )}
              >
                {group.name}
              </span>
              <span className="text-ink-muted">{group.when}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4 border-line-subtle border-t pt-4">
        <div className="space-y-2">
          <p className="font-semibold text-ink-muted text-xs">
            가장 급한 Lane 고르기 (하위 10비트)
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-ink-muted text-xs">
            {ZONE_LEGEND.map(({ zone, label }) => (
              <li key={zone} className="flex items-center gap-1.5">
                <span
                  className={cn(
                    "inline-block size-3 rounded-xs border bg-paper-solid",
                    ZONE_CLASS[zone],
                  )}
                />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid max-w-md grid-cols-10 gap-0.5 text-center font-ubuntu-mono text-[10px] text-ink-faint sm:gap-1">
          {VIEW_BIT_ORDER.map((bit) => (
            <span key={bit}>{bit}</span>
          ))}
        </div>

        <ol className="space-y-4">
          <StepRow
            index={1}
            title="lanes"
            description="처음에는 SyncLane과 TransitionLane1이 함께 담겨 있다. 칸을 눌러 비트를 직접 바꿔 볼 수 있다. 기준 칸 아래쪽은 언제나 0이다."
          >
            <BitRow value={lanes} pivot={pivot} onToggle={toggleBit} />
          </StepRow>
          <StepRow
            index={2}
            title="모든 비트 뒤집기 (~lanes)"
            description="기준 칸은 0이 되고, 아래쪽 0들은 1이 된다. 위쪽도 모두 반대가 된다."
          >
            <BitRow value={inverted} pivot={pivot} />
          </StepRow>
          <StepRow
            index={3}
            title="1 더하기 (-lanes)"
            description="아래쪽 1들은 올림을 넘기며 다시 0이 되고, 올림은 기준 칸에서 멈춰 1이 된다. 위쪽에는 올림이 가지 않아 뒤집힌 채로 남는다."
          >
            <BitRow value={negated} pivot={pivot} />
          </StepRow>
          <StepRow
            index={4}
            title="lanes & -lanes"
            description="두 값 모두 1인 칸만 남는다. 위쪽은 두 값이 서로 반대라 0, 아래쪽은 lanes가 0이라 0이다. 둘 다 1인 칸은 기준 칸 하나뿐이다."
          >
            <BitRow value={highest} pivot={pivot} isResult />
          </StepRow>
        </ol>

        <div className="flex flex-wrap items-center justify-between gap-2 border-line-subtle border-t pt-3 text-xs">
          <p className="text-ink">
            가장 급한 Lane:{" "}
            <span className="font-semibold font-ubuntu-mono text-seal">
              {resultLabel}
            </span>
          </p>
          <button
            type="button"
            onClick={() => setLanes(INITIAL_LANES)}
            className="hanji rounded-xs border border-line bg-paper px-3 py-1.5 text-ink text-xs transition-colors hover:border-ink-faint hover:bg-paper-hover hover:text-ink-strong"
          >
            처음 값으로
          </button>
        </div>
      </section>
    </div>
  );
}
