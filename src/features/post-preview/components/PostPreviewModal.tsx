import { useNavigate } from "@tanstack/react-router";
import { Maximize2, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  type TargetAndTransition,
  useReducedMotion,
  type Variants,
} from "motion/react";
import { type ReactNode, useRef, useState } from "react";
import { Button, Dialog, Modal, ModalOverlay } from "react-aria-components";
import {
  PostPreviewProgressBar,
  PostPreviewSkeleton,
} from "#/features/post-preview/components/PostPreviewLoading";
import { cn } from "#/shared/lib/tailwind";

const MotionModalOverlay = motion.create(ModalOverlay);
const MotionModal = motion.create(Modal);

/** 미리보기 창이 튀어나오고 들어갈 화면 위의 점 */
export type PreviewOrigin = { x: number; y: number };

/** 창이 origin 자리에서 튀어나와 가운데에 자리 잡고, 닫히면 다시 그 자리로 들어가는 움직임 */
const createModalVariants = (
  origin: PreviewOrigin | null,
  shouldReduceMotion: boolean,
): Variants => {
  if (shouldReduceMotion || !origin) {
    return {
      hidden: { opacity: 0 },
      visible: { opacity: 1, transition: { duration: 0.2 } },
    };
  }

  const fromOrigin = {
    opacity: 0,
    scale: 0.3,
    x: origin.x - window.innerWidth / 2,
    y: origin.y - window.innerHeight / 2,
  };

  return {
    hidden: { ...fromOrigin, transition: { duration: 0.22, ease: "easeIn" } },
    visible: {
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      transition: {
        type: "spring",
        bounce: 0.18,
        duration: 0.5,
        opacity: { duration: 0.15 },
      },
    },
  };
};

/** 창을 화면 전체 크기로 키우는 움직임. 확대 버튼을 누른 순간의 화면 크기를 쓴다 */
const createExpandTarget = (): TargetAndTransition => ({
  // 여기서 빠진 값은 motion이 initial(hidden)로 되돌리므로, visible의 값을 함께 고정한다
  opacity: 1,
  scale: 1,
  x: 0,
  y: 0,
  width: window.innerWidth,
  height: window.innerHeight,
  maxWidth: window.innerWidth,
  borderRadius: 0,
  transition: {
    type: "spring",
    bounce: 0,
    duration: 0.35,
    // max-width는 rem 값에서 이어서 움직이지 못하고 끝에 한 번에 바뀌므로, 처음부터 풀어 둔다
    maxWidth: { duration: 0 },
  },
});

type PostPreviewModalProps = {
  href: string;
  origin: PreviewOrigin | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
};

/** 다른 글을 iframe으로 띄워 미리 보여주고, 확대하면 해당 페이지로 이동하는 모달 */
export function PostPreviewModal({
  href,
  origin,
  isOpen,
  onOpenChange,
}: PostPreviewModalProps) {
  const [title, setTitle] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isFrameMounted, setIsFrameMounted] = useState(false);
  const [expandTarget, setExpandTarget] = useState<TargetAndTransition | null>(
    null,
  );

  const iframeRef = useRef<HTMLIFrameElement>(null);

  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion() ?? false;

  const modalVariants = createModalVariants(origin, shouldReduceMotion);
  const isExpanding = expandTarget !== null;

  const handleExitComplete = () => {
    // 닫히면 iframe도 사라지므로, 다시 열 때 로딩 표시부터 보이도록 되돌린다
    setIsLoading(true);
    setIsFrameMounted(false);
    setExpandTarget(null);
  };

  const handleLoad = () => {
    setTitle(iframeRef.current?.contentDocument?.title ?? "");
    setIsLoading(false);
  };

  const navigateToFrame = async () => {
    // 모달 안에서 다른 글로 옮겨 갔을 수 있으니, 처음 링크가 아닌 iframe의 현재 주소로 이동한다
    const frameWindow = iframeRef.current?.contentWindow;
    const frameLocation = frameWindow?.location;
    const target = frameLocation?.protocol.startsWith("http")
      ? `${frameLocation.pathname}${frameLocation.search}${frameLocation.hash}`
      : href;
    const frameScrollY = frameWindow?.scrollY ?? 0;

    await navigate({ href: target });
    // 같은 글 라우트라 이 모달이 그대로 남으므로, 미리보기에서 보던 위치로 맞춘 뒤 직접 닫는다
    window.scrollTo({ top: frameScrollY, behavior: "instant" });
    onOpenChange(false);
  };

  const handleExpand = () => {
    if (shouldReduceMotion) {
      void navigateToFrame();
      return;
    }
    setExpandTarget(createExpandTarget());
  };

  const handleModalAnimationComplete = (definition: unknown) => {
    // 같은 출처 iframe은 이 페이지와 메인 스레드를 나눠 써서 열리는 움직임을 끊으므로, 다 열린 뒤에 불러온다
    if (definition === "visible") setIsFrameMounted(true);
    if (isExpanding) void navigateToFrame();
  };

  return (
    <AnimatePresence onExitComplete={handleExitComplete}>
      {isOpen && (
        <MotionModalOverlay
          isOpen
          onOpenChange={onOpenChange}
          isDismissable={!isExpanding}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.2 } }}
          className="fixed inset-0 isolate z-50 flex h-dvh w-full items-center justify-center bg-black/25 p-2 backdrop-blur-[3px] sm:p-4 lg:p-6 dark:bg-black/45"
        >
          <MotionModal
            variants={modalVariants}
            initial="hidden"
            animate={expandTarget ?? "visible"}
            exit={
              isExpanding
                ? { opacity: 0, transition: { duration: 0.15 } }
                : "hidden"
            }
            onAnimationComplete={handleModalAnimationComplete}
            className={cn(
              "flex h-full w-full max-w-5xl shrink-0 flex-col overflow-hidden rounded-2xl bg-background shadow-peek outline-hidden ring-1 ring-black/8 sm:h-[90dvh] xl:max-w-6xl 2xl:max-w-7xl dark:ring-white/12",
              isExpanding && "pointer-events-none",
            )}
          >
            <Dialog
              aria-label={title || "글 미리보기"}
              className="flex h-full flex-col outline-hidden"
            >
              {({ close }) => (
                <>
                  <div className="relative flex shrink-0 items-center gap-2 border-line-subtle border-b bg-paper/60 py-1.5 ps-4 pe-1.5 backdrop-blur-md">
                    <img
                      src="/favicon.ico"
                      alt=""
                      className="size-4 shrink-0 rounded-xs"
                    />
                    <p className="min-w-0 flex-1 truncate text-ink-muted text-sm">
                      {title || decodeURI(href)}
                    </p>
                    <ToolbarButton label="페이지로 이동" onPress={handleExpand}>
                      <Maximize2 className="size-4" />
                    </ToolbarButton>
                    <ToolbarButton label="닫기" onPress={close}>
                      <X className="size-4" />
                    </ToolbarButton>
                    <AnimatePresence>
                      {isLoading && <PostPreviewProgressBar />}
                    </AnimatePresence>
                  </div>
                  <div className="relative flex-1">
                    <AnimatePresence>
                      {isLoading && <PostPreviewSkeleton />}
                    </AnimatePresence>
                    {isFrameMounted && (
                      <iframe
                        ref={iframeRef}
                        src={href}
                        title={title || "글 미리보기"}
                        onLoad={handleLoad}
                        className={cn(
                          "size-full transition-opacity duration-300",
                          isLoading && "opacity-0",
                        )}
                      />
                    )}
                  </div>
                </>
              )}
            </Dialog>
          </MotionModal>
        </MotionModalOverlay>
      )}
    </AnimatePresence>
  );
}

type ToolbarButtonProps = {
  label: string;
  onPress: () => void;
  children: ReactNode;
};

/** 미리보기 상단 막대의 아이콘 버튼 */
function ToolbarButton({ label, onPress, children }: ToolbarButtonProps) {
  return (
    <Button
      onPress={onPress}
      aria-label={label}
      className="cursor-pointer rounded-lg p-2 text-ink-muted transition-colors hover:bg-paper-hover hover:text-ink-strong"
    >
      {children}
    </Button>
  );
}
