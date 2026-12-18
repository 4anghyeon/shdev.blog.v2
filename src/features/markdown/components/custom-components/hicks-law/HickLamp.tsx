import { Lantern } from "#/features/markdown/components/custom-components/hicks-law/Lantern";

type HickLampProps = {
  isLit: boolean;
  label: string;
  onPress?: (timeStamp: number) => void;
};

/** 반응 시간 실험에서 누르는 등롱 버튼 */
export function HickLamp({ isLit, label, onPress }: HickLampProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={!onPress}
      onPointerDown={(event) => onPress?.(event.timeStamp)}
      className="flex w-full max-w-12 touch-manipulation select-none justify-center disabled:cursor-default"
    >
      <Lantern isLit={isLit} className="h-28 w-auto max-w-full" />
    </button>
  );
}
