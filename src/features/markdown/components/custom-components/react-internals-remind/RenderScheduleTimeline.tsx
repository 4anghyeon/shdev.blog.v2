import { DiagramPanel } from "#/features/markdown/components/custom-components/DiagramPanel";

type Phase = {
  title: string;
  isHighlighted?: boolean;
  titleClass?: string;
  items: { label: string; desc: string }[];
};

const PHASES: Phase[] = [
  {
    title: "onChange 실행 중",
    items: [
      {
        label: "setQuery('ㅋ')",
        desc: "SyncLane 업데이트를 대기열에 넣고, 핸들러가 끝나면 루트를 확인하도록 예약한다.",
      },
      {
        label: "setFilter('ㅋ')",
        desc: "startTransition 안이라 트랜지션 Lane 업데이트가 된다. 확인은 이미 예약돼 있어 다시 걸지 않는다.",
      },
    ],
  },
  {
    title: "핸들러가 끝난 직후 (마이크로태스크)",
    isHighlighted: true,
    items: [
      {
        label: "루트 확인",
        desc: "pendingLanes에 SyncLane과 트랜지션 Lane이 남아 있다.",
      },
      {
        label: "SyncLane 렌더",
        desc: "그 자리에서 바로 렌더한다. 입력창에 'ㅋ'가 보이고, 목록은 아직 그대로다.",
      },
    ],
  },
  {
    title: "조금 뒤 (Scheduler 태스크)",
    titleClass: "text-pigment-celadon",
    items: [
      {
        label: "트랜지션 렌더",
        desc: "남은 트랜지션 Lane을 Scheduler가 실행한다. 목록이 'ㅋ'로 필터링된다.",
      },
    ],
  },
];

/** set 함수 호출부터 SyncLane 렌더, 트랜지션 렌더까지 일어나는 순서를 시간 흐름대로 보여준다 */
export function RenderScheduleTimeline() {
  return (
    <div className="space-y-1.5 text-sm">
      {PHASES.map((phase) => (
        <DiagramPanel
          key={phase.title}
          title={<span className={phase.titleClass}>{phase.title}</span>}
          highlighted={phase.isHighlighted}
        >
          <ol className="space-y-1.5">
            {phase.items.map((item) => (
              <li
                key={item.label}
                className="rounded-xs bg-background px-3 py-2"
              >
                <code className="font-semibold text-ink-strong text-xs">
                  {item.label}
                </code>
                <p className="mt-0.5 break-keep text-ink-muted text-xs leading-relaxed">
                  {item.desc}
                </p>
              </li>
            ))}
          </ol>
        </DiagramPanel>
      ))}
    </div>
  );
}
