import { useEffect, useState } from "react";

/** 단계형 예제의 현재 단계와 자동 재생 상태를 관리한다. 재생은 사용자가 시작해야 하고, 마지막 단계에서 멈춘다 */
export function useStepPlayer(total: number, intervalMs: number) {
  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const isFirst = step === 0;
  const isLast = step === total - 1;
  const isRunning = isPlaying && !isLast;

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => setStep((prev) => prev + 1), intervalMs);
    return () => clearInterval(timer);
  }, [isRunning, intervalMs]);

  const play = () => {
    if (isLast) {
      setStep(0);
    }
    setIsPlaying(true);
  };

  const pause = () => setIsPlaying(false);

  const goTo = (next: number) => {
    setIsPlaying(false);
    setStep(Math.min(Math.max(next, 0), total - 1));
  };

  return { step, isFirst, isLast, isRunning, play, pause, goTo };
}
