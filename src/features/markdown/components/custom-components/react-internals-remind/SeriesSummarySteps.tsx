type SummaryStep = {
  title: string;
  description: string;
};

type SummaryGroup = {
  label: string;
  steps: SummaryStep[];
};

const GROUPS: SummaryGroup[] = [
  {
    label: "서버에서",
    steps: [
      {
        title: "서버 렌더링",
        description:
          "서버가 첫 화면을 HTML로 미리 만들어 보낸다. 데이터가 늦는 부분은 자리만 먼저 보여 주고, 준비되면 이어서 보낸다.",
      },
      {
        title: "하이드레이션",
        description:
          "브라우저의 React가 이미 그려진 화면에 Fiber를 하나씩 연결한다. 이게 끝나야 클릭과 입력에 반응한다.",
      },
    ],
  },
  {
    label: '브라우저에서 "ㅋ"를 입력하면',
    steps: [
      {
        title: "set 함수 호출",
        description:
          '"ㅋ"를 입력하면 setQuery와 setFilter가 호출된다. React는 업데이트마다 얼마나 급한지(Lane)를 정해 대기열에 넣어 둔다.',
      },
      {
        title: "리렌더할 곳 표시와 렌더 예약",
        description:
          "어느 컴포넌트를 다시 렌더해야 하는지 표시해 두고, 렌더를 예약한다. 값이 그대로면 아무것도 하지 않는다.",
      },
      {
        title: "렌더 단계",
        description:
          "표시된 컴포넌트만 다시 호출해서 무엇이 바뀌었는지 찾는다. 급한 입력창은 한 번에, 목록은 틈틈이 쉬어 가며 처리한다. 아직 화면은 그대로다.",
      },
      {
        title: "커밋 단계",
        description:
          "찾아 둔 변경을 실제 DOM에 한 번에 반영한다. 이 작업은 중간에 멈추지 않는다.",
      },
      {
        title: "페인트, 그리고 useEffect",
        description:
          "브라우저가 바뀐 DOM을 화면에 그린다. 목록처럼 급하지 않은 렌더라면 useEffect는 그다음에 실행된다.",
      },
    ],
  },
];

/** 그룹마다 이어지는 단계 번호를 붙인다 */
function withNumbers(groups: SummaryGroup[]) {
  let count = 0;
  return groups.map((group) => ({
    ...group,
    steps: group.steps.map((step) => {
      count += 1;
      return { ...step, number: count };
    }),
  }));
}

const NUMBERED_GROUPS = withNumbers(GROUPS);

/** 시리즈에서 본 과정을 일어나는 순서대로 카드로 정리한다 */
export function SeriesSummarySteps() {
  return (
    <div className="my-6 space-y-6 break-keep">
      {NUMBERED_GROUPS.map((group) => (
        <section key={group.label} className="space-y-3">
          <div className="flex items-center gap-3">
            <p className="font-semibold text-ink-strong text-xs">
              {group.label}
            </p>
            <span className="h-px flex-1 bg-line-subtle" />
          </div>
          <ol className="space-y-3">
            {group.steps.map((step) => (
              <li
                key={step.title}
                className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-3"
              >
                <span className="mt-2.5 flex size-7 items-center justify-center rounded-full border border-ink bg-paper-solid font-ubuntu-mono text-ink-strong text-xs">
                  {step.number}
                </span>
                <div className="space-y-1.5 rounded-xs border border-line-subtle bg-paper-solid px-4 py-3">
                  <p className="font-semibold text-[15px] text-ink-strong">
                    {step.title}
                  </p>
                  <p className="text-ink text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
