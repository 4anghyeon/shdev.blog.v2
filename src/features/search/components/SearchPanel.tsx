import { Search as SearchIcon, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button, Input, TextField } from "react-aria-components";
import { usePopularPosts } from "#/features/post-views/hooks/use-popular-posts";
import { SearchContent } from "#/features/search/components/SearchContent";
import {
  loadPagefind,
  type PagefindResult,
} from "#/features/search/helper/pagefind";
import { DEFAULT_LANG } from "#/shared/constant/lang";

interface SearchPanelProps {
  search: string;
  results: PagefindResult[];
  onSearchChange: (search: string) => void;
  onResultsChange: (results: PagefindResult[]) => void;
  onClose: () => void;
}

/** 검색창과 결과 목록. 모달이 열릴 때 마운트되며, 이때 검색 라이브러리와 인기글을 불러온다. */
export function SearchPanel({
  search,
  results,
  onSearchChange,
  onResultsChange,
  onClose,
}: SearchPanelProps) {
  const popularPosts = usePopularPosts();

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const latestSearchRef = useRef(search);

  const showPopularPosts = results.length === 0 && popularPosts.length > 0;

  const focusResult = (index: number) => {
    const links = resultsRef.current?.querySelectorAll<HTMLAnchorElement>("a");
    links?.[index]?.focus();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    // 한글 조합 중에 포커스를 옮기면 조합 중이던 글자가 한 번 더 입력된다
    if (e.nativeEvent.isComposing) return;

    if (e.key === "ArrowDown" && (results.length > 0 || showPopularPosts)) {
      e.preventDefault();
      focusResult(0);
    }
  };

  const handleResultKeyDown = (e: React.KeyboardEvent, index: number) => {
    const links = resultsRef.current?.querySelectorAll<HTMLAnchorElement>("a");
    if (!links) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (index < links.length - 1) focusResult(index + 1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (index > 0) focusResult(index - 1);
      else inputRef.current?.focus();
    } else if (e.key === "Backspace") {
      e.preventDefault();
      inputRef.current?.focus();
    }
  };

  const handleSearch = async (value: string) => {
    latestSearchRef.current = value;
    onSearchChange(value);
    if (value === "") {
      onResultsChange([]);
      return;
    }

    const pagefind = await loadPagefind();
    if (!pagefind) {
      onResultsChange([]);
      return;
    }

    const searchRes = await pagefind.search(value, {
      filters: {
        lang: DEFAULT_LANG,
      },
    });

    const resultsData = await Promise.all(
      searchRes.results.slice(0, 10).map(async (r: any) => {
        const data = await r.data();
        return {
          ...data,
          url: data.url.replace(/^\/client/, ""),
        };
      }),
    );
    // 먼저 입력한 검색어의 결과가 늦게 도착하면 버린다
    if (latestSearchRef.current === value) onResultsChange(resultsData);
  };

  const handleSelect = () => {
    onClose();
    handleSearch("");
  };

  useEffect(() => {
    loadPagefind();
  }, []);

  return (
    <div className="flex flex-col">
      <div className="flex items-center border-line-subtle border-b px-4 py-3">
        <SearchIcon className="mr-3 h-5 w-5 text-ink-faint" />
        <TextField
          autoFocus
          aria-label="게시글 검색"
          className="flex-1"
          value={search}
          onChange={handleSearch}
        >
          <Input
            ref={inputRef}
            placeholder="게시글 검색..."
            className="w-full border-none bg-transparent text-ink-strong text-lg outline-hidden placeholder:text-ink-faint"
            onKeyDown={handleInputKeyDown}
          />
        </TextField>
        <Button
          onPress={onClose}
          className="ml-3 rounded-xs p-1 transition-colors hover:bg-paper-hover"
        >
          <X className="h-5 w-5 text-ink-faint" />
        </Button>
      </div>

      <div className="max-h-[60vh] overflow-y-auto p-2">
        <SearchContent
          search={search}
          results={results}
          popularPosts={popularPosts}
          resultsRef={resultsRef}
          onSelect={handleSelect}
          onResultKeyDown={handleResultKeyDown}
        />
      </div>
    </div>
  );
}
