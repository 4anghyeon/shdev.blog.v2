import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
} from "lucide-react";

type StepPlayerButtonsProps = {
  isFirst: boolean;
  isLast: boolean;
  isRunning: boolean;
  onPlay: () => void;
  onPause: () => void;
  onPrev: () => void;
  onNext: () => void;
};

const BUTTON_CLASS =
  "hanji flex items-center justify-center rounded-xs border border-line bg-paper p-1.5 text-ink transition-colors hover:border-ink-faint hover:bg-paper-hover hover:text-ink-strong disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-paper disabled:hover:text-ink";

/** 재생 버튼의 아이콘과 이름을 상태에 맞게 고른다 */
function getPlayButton(isRunning: boolean, isLast: boolean) {
  if (isRunning) {
    return { label: "일시정지", icon: <Pause className="size-4" /> };
  }
  if (isLast) {
    return {
      label: "처음부터 다시 재생",
      icon: <RotateCcw className="size-4" />,
    };
  }
  return { label: "재생", icon: <Play className="size-4" /> };
}

/** 단계형 예제의 재생, 이전, 다음 버튼 */
export function StepPlayerButtons({
  isFirst,
  isLast,
  isRunning,
  onPlay,
  onPause,
  onPrev,
  onNext,
}: StepPlayerButtonsProps) {
  const playButton = getPlayButton(isRunning, isLast);

  return (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={isRunning ? onPause : onPlay}
        aria-label={playButton.label}
      >
        {playButton.icon}
      </button>
      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={onPrev}
        disabled={isFirst}
        aria-label="이전 단계"
      >
        <ChevronLeft className="size-4" />
      </button>
      <button
        type="button"
        className={BUTTON_CLASS}
        onClick={onNext}
        disabled={isLast}
        aria-label="다음 단계"
      >
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
