import { cn } from "#/shared/lib/tailwind";

const INNER_RADIUS = 5;
const OUTER_RADIUS = 9;
// 손끝이 아래에서 위로 누르므로 위쪽 반원으로만 퍼지게 한다
const ANGLES = [-160, -120, -90, -60, -20];

const RAYS = ANGLES.map((angle) => {
  const radian = (angle * Math.PI) / 180;
  return {
    angle,
    x1: Math.cos(radian) * INNER_RADIUS,
    y1: Math.sin(radian) * INNER_RADIUS,
    x2: Math.cos(radian) * OUTER_RADIUS,
    y2: Math.sin(radian) * OUTER_RADIUS,
  };
});

/** 무언가를 누른 순간 사방으로 튀는 짧은 선 */
export function TapBurst({ className }: { className?: string }) {
  return (
    <svg
      viewBox="-10 -10 20 20"
      aria-hidden="true"
      className={cn("pointer-events-none overflow-visible", className)}
    >
      {RAYS.map((ray) => (
        <line
          key={ray.angle}
          x1={ray.x1}
          y1={ray.y1}
          x2={ray.x2}
          y2={ray.y2}
          strokeWidth={1.6}
          strokeLinecap="round"
          stroke="currentColor"
        />
      ))}
    </svg>
  );
}
