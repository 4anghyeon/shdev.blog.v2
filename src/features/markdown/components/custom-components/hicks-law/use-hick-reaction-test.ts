import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  type HickMeasurement,
  hickLawHelper,
} from "#/features/markdown/components/custom-components/hicks-law/hick-law";

const CHOICE_COUNTS = [1, 2, 4, 8] as const;
const TRIALS_PER_BLOCK = 6;
const WARM_UP_TRIALS = 1;
const MIN_FOREPERIOD = 600;
const MAX_FOREPERIOD = 1500;
// 청사초롱 수가 바뀐 걸 알아챌 시간을 주려고 새 단계의 첫 불은 조금 늦게 켠다
const BLOCK_CHANGE_DELAY = 800;
const FEEDBACK_DURATION = 900;
// 불이 켜진 뒤 이 시간 안에 누르지 않으면 자리를 비운 것으로 보고 처음으로 되돌린다
const IDLE_TIMEOUT = 10_000;

type ChoiceCount = (typeof CHOICE_COUNTS)[number];

export type HickTestPhase =
  | "intro"
  | "waiting"
  | "stimulus"
  | "early"
  | "wrong"
  | "result";

const randomForeperiod = () =>
  MIN_FOREPERIOD + Math.random() * (MAX_FOREPERIOD - MIN_FOREPERIOD);

/** 선택지 수마다 연습 시행을 뺀 반응 시간의 중앙값을 구한다. */
const summarize = (trials: Array<HickMeasurement>) =>
  CHOICE_COUNTS.flatMap((count) => {
    const reactionTime = hickLawHelper.median(
      trials
        .filter((trial) => trial.count === count)
        .map((trial) => trial.reactionTime),
    );
    return reactionTime === null ? [] : [{ count, reactionTime }];
  });

/** 힉의 법칙 반응 시간 실험의 진행 상태와 측정값을 관리한다. */
export const useHickReactionTest = () => {
  const [phase, setPhase] = useState<HickTestPhase>("intro");
  const [blockIndex, setBlockIndex] = useState(0);
  const [trialIndex, setTrialIndex] = useState(0);
  const [target, setTarget] = useState<number | null>(null);
  const [trials, setTrials] = useState<Array<HickMeasurement>>([]);
  const [idleDeadline, setIdleDeadline] = useState<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const shownAtRef = useRef<number | null>(null);

  const count = CHOICE_COUNTS[blockIndex];
  const progress =
    (blockIndex * TRIALS_PER_BLOCK + trialIndex) /
    (CHOICE_COUNTS.length * TRIALS_PER_BLOCK);
  const measurements = summarize(trials);
  const fit = hickLawHelper.fit(measurements);

  const clearTimer = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  const schedule = (callback: () => void, delay: number) => {
    clearTimer();
    timerRef.current = window.setTimeout(callback, delay);
  };

  const reset = () => {
    clearTimer();
    setPhase("intro");
    setTarget(null);
    setTrials([]);
    setBlockIndex(0);
    setTrialIndex(0);
    setIdleDeadline(null);
  };

  const showStimulus = (choiceCount: ChoiceCount) => {
    setTarget(Math.floor(Math.random() * choiceCount));
    setPhase("stimulus");
    setIdleDeadline(Date.now() + IDLE_TIMEOUT);
    schedule(reset, IDLE_TIMEOUT);
  };

  const waitForStimulus = (choiceCount: ChoiceCount, extraDelay = 0) => {
    setPhase("waiting");
    setTarget(null);
    setIdleDeadline(null);
    schedule(() => showStimulus(choiceCount), randomForeperiod() + extraDelay);
  };

  const start = () => {
    setTrials([]);
    setBlockIndex(0);
    setTrialIndex(0);
    waitForStimulus(CHOICE_COUNTS[0]);
  };

  const finishTrial = (reactionTime: number) => {
    if (trialIndex >= WARM_UP_TRIALS) {
      setTrials((prev) => [...prev, { count, reactionTime }]);
    }

    const nextTrialIndex = trialIndex + 1;
    if (nextTrialIndex < TRIALS_PER_BLOCK) {
      setTrialIndex(nextTrialIndex);
      waitForStimulus(count);
      return;
    }

    const nextBlockIndex = blockIndex + 1;
    if (nextBlockIndex >= CHOICE_COUNTS.length) {
      clearTimer();
      setTarget(null);
      setIdleDeadline(null);
      setPhase("result");
      return;
    }

    setBlockIndex(nextBlockIndex);
    setTrialIndex(0);
    waitForStimulus(CHOICE_COUNTS[nextBlockIndex], BLOCK_CHANGE_DELAY);
  };

  /** 청사초롱 하나를 눌렀을 때 호출한다. timeStamp는 입력 이벤트의 발생 시각이다. */
  const respond = (lampIndex: number, timeStamp: number) => {
    if (phase === "waiting") {
      setPhase("early");
      schedule(() => waitForStimulus(count), FEEDBACK_DURATION);
      return;
    }
    if (phase !== "stimulus") return;

    if (lampIndex !== target) {
      setTarget(null);
      setIdleDeadline(null);
      setPhase("wrong");
      schedule(() => waitForStimulus(count), FEEDBACK_DURATION);
      return;
    }

    const shownAt = shownAtRef.current;
    if (shownAt === null) return;
    finishTrial(timeStamp - shownAt);
  };

  useLayoutEffect(() => {
    // 프레임이 밀리는 환경에서도 시작 시각이 늦게 찍히지 않도록, 불이 DOM에 반영된 직후 페인트 전에 기록한다
    shownAtRef.current = phase === "stimulus" ? performance.now() : null;
  }, [phase]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  return {
    phase,
    count,
    progress,
    target,
    idleDeadline,
    measurements,
    fit,
    start,
    respond,
  };
};
