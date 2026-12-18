import { cva, type VariantProps } from "class-variance-authority";
import { GloveCursor } from "#/features/markdown/components/custom-components/hicks-law/GloveCursor";
import { TapBurst } from "#/features/markdown/components/custom-components/hicks-law/TapBurst";
import { cn } from "#/shared/lib/tailwind";

const burstVariants = cva(
  "absolute -top-3 left-px size-7 animate-glove-burst motion-reduce:hidden",
  {
    variants: {
      tone: {
        terminal: "text-cyan-300",
        seal: "text-paper-solid",
        light: "text-seal",
      },
    },
  },
);

type TapHintProps = VariantProps<typeof burstVariants> & {
  /** 손끝이 가리킬 위치를 정하는 배치 클래스 */
  className?: string;
};

/** 장갑 커서가 톡톡 누르며 손끝에서 선이 튀는, 눌러 보라는 신호 */
export function TapHint({ tone, className }: TapHintProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none absolute block w-9", className)}
    >
      <TapBurst className={burstVariants({ tone })} />
      <GloveCursor className="block w-9 animate-glove-tap motion-reduce:animate-none" />
    </span>
  );
}
