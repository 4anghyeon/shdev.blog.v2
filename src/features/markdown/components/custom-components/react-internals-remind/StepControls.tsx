type StepControlsProps = {
  step: number;
  total: number;
  onChange: (step: number) => void;
};

/** 단계형 예제에서 공통으로 쓰는 이전/다음 버튼 */
export function StepControls({ step, total, onChange }: StepControlsProps) {
  const buttonClass =
    "rounded-md border border-line px-3 py-1.5 text-ink text-xs transition-colors hover:bg-paper-hover disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        className={buttonClass}
        disabled={step === 0}
        onClick={() => onChange(step - 1)}
      >
        이전
      </button>
      <span className="font-mono text-ink-muted text-xs">
        {step + 1} / {total}
      </span>
      <button
        type="button"
        className={buttonClass}
        disabled={step === total - 1}
        onClick={() => onChange(step + 1)}
      >
        다음
      </button>
    </div>
  );
}
