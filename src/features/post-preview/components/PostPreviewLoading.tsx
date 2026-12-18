import { motion, useReducedMotion } from "motion/react";

const SKELETON_LINES = [
  { key: "line-1", width: "100%" },
  { key: "line-2", width: "94%" },
  { key: "line-3", width: "97%" },
  { key: "line-4", width: "62%" },
];

/** 미리보기 상단 막대 아래를 좌우로 오가는 가는 진행 바 */
export function PostPreviewProgressBar() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      exit={{ opacity: 0, transition: { duration: 0.4 } }}
      className="absolute inset-x-0 -bottom-px z-10 h-0.5 overflow-x-clip"
    >
      <motion.div
        className="h-full w-2/5 rounded-full bg-linear-to-r from-transparent via-seal to-transparent drop-shadow-[0_0_6px_var(--color-seal)]"
        animate={shouldReduceMotion ? undefined : { x: ["-100%", "250%"] }}
        transition={{
          duration: 1.8,
          ease: "easeInOut",
          repeat: Number.POSITIVE_INFINITY,
        }}
      />
    </motion.div>
  );
}

/** iframe이 뜨기 전까지 글 모양을 흉내 내 보여주는 뼈대 화면 */
export function PostPreviewSkeleton() {
  return (
    <motion.div
      role="status"
      aria-label="글을 불러오는 중"
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className="pointer-events-none absolute inset-0 overflow-hidden px-6 pt-24"
    >
      <div className="mx-auto flex max-w-185 animate-pulse flex-col gap-y-4">
        <div className="h-3 w-24 rounded-full bg-paper-hover" />
        <div className="h-9 w-3/4 rounded-md bg-paper-hover" />
        <div className="h-16 w-full rounded-md bg-paper-hover/70" />
        <div className="mt-6 flex flex-col gap-y-3">
          {SKELETON_LINES.map((line) => (
            <div
              key={line.key}
              className="h-3 rounded-full bg-paper-hover"
              style={{ width: line.width }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}
