import { cva } from "class-variance-authority";
import { useState } from "react";
import { Dialog, ModalOverlay, Modal as RACModal } from "react-aria-components";
import { SearchPanel } from "#/features/search/components/SearchPanel";
import type { PagefindResult } from "#/features/search/helper/pagefind";

const overlayStyles = cva(
  "fixed top-0 left-0 isolate z-50 h-[100dvh] w-full bg-scrim text-center backdrop-blur-xs",
  {
    variants: {
      isEntering: { true: "fade-in animate-in duration-200 ease-out" },
      isExiting: { true: "fade-out animate-out duration-200 ease-in" },
    },
  },
);

const modalStyles = cva(
  "hanji max-h-[calc(var(--visual-viewport-height)*.9)] w-full max-w-[min(90vw,650px)] overflow-hidden rounded-xs border border-line bg-paper-raised bg-clip-padding text-left align-middle font-sans text-ink shadow-2xl backdrop-blur-xl dark:backdrop-blur-2xl",
  {
    variants: {
      isEntering: { true: "zoom-in-105 animate-in duration-200 ease-out" },
      isExiting: { true: "zoom-out-95 animate-out duration-200 ease-in" },
    },
  },
);

/** 검색 모달. 닫았다 다시 열어도 검색어와 결과가 남도록 상태를 여기서 들고 있는다. */
export function SearchModal() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<PagefindResult[]>([]);

  return (
    <ModalOverlay
      className={({ isEntering, isExiting }) =>
        overlayStyles({ isEntering, isExiting })
      }
      isDismissable
    >
      <div className="sticky top-0 left-0 box-border flex h-dvh w-full items-start justify-center p-4 pt-16">
        <RACModal
          className={({ isEntering, isExiting }) =>
            modalStyles({ isEntering, isExiting })
          }
        >
          <Dialog role="dialog" className="outline-hidden">
            {({ close }) => (
              <SearchPanel
                search={search}
                results={results}
                onSearchChange={setSearch}
                onResultsChange={setResults}
                onClose={close}
              />
            )}
          </Dialog>
        </RACModal>
      </div>
    </ModalOverlay>
  );
}
