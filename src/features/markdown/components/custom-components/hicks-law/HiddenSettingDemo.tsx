import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { DiagramPanel } from "#/features/markdown/components/custom-components/DiagramPanel";
import { TapHint } from "#/features/markdown/components/custom-components/hicks-law/TapHint";
import { cn } from "#/shared/lib/tailwind";

type MenuItem = {
  label: string;
  children?: Array<MenuItem>;
  isDarkModeToggle?: boolean;
};

const ROOT_TITLE = "설정";

// 화면마다 항목을 2~3개로 줄인 대신, 다크 모드를 세 단계 아래에 숨겨 둔 메뉴
const MENU: Array<MenuItem> = [
  { label: "계정", children: [{ label: "프로필" }, { label: "로그아웃" }] },
  { label: "알림", children: [{ label: "푸시 알림" }, { label: "이메일" }] },
  {
    label: "더보기",
    children: [
      { label: "공지사항" },
      { label: "고객센터" },
      {
        label: "고급 설정",
        children: [
          { label: "데이터 관리" },
          {
            label: "화면",
            children: [
              { label: "글자 크기" },
              { label: "다크 모드", isDarkModeToggle: true },
            ],
          },
        ],
      },
    ],
  },
];

/** 지나온 항목 이름들을 따라 현재 화면의 항목 목록을 찾는다. */
const findItems = (path: Array<string>) =>
  path.reduce<Array<MenuItem>>(
    (items, label) =>
      items.find((item) => item.label === label)?.children ?? items,
    MENU,
  );

/** 단순하게 줄인 메뉴 깊숙이 숨은 다크 모드를 찾아 켜 보게 한다. */
export function HiddenSettingDemo() {
  const [path, setPath] = useState<Array<string>>([]);
  const [taps, setTaps] = useState(0);
  const [isDark, setIsDark] = useState(false);

  const items = findItems(path);
  const title = path.at(-1) ?? ROOT_TITLE;

  const open = (label: string) => {
    setTaps((prev) => prev + 1);
    setPath((prev) => [...prev, label]);
  };

  const back = () => {
    setTaps((prev) => prev + 1);
    setPath((prev) => prev.slice(0, -1));
  };

  const turnOnDarkMode = () => {
    if (isDark) return;
    setTaps((prev) => prev + 1);
    setIsDark(true);
  };

  const restart = () => {
    setPath([]);
    setTaps(0);
    setIsDark(false);
  };

  return (
    <DiagramPanel className="flex flex-col items-center gap-6 space-y-0 px-5 py-8 text-center sm:px-5 sm:py-8">
      <p className="font-bold text-ink-strong text-xl">다크 모드를 켜 보세요</p>
      <div className="relative w-full max-w-xs">
        <div
          className={cn(
            "overflow-hidden rounded-lg border text-left text-sm shadow-lg transition-colors duration-500",
            isDark
              ? "border-stone-700 bg-stone-900 text-stone-100"
              : "border-stone-200 bg-stone-50 text-stone-900",
          )}
        >
          <div className="relative flex h-11 items-center justify-center border-current/10 border-b font-semibold">
            {path.length > 0 && (
              <button
                type="button"
                onClick={back}
                aria-label="뒤로"
                className="absolute left-2 rounded-xs p-1 opacity-70 hover:opacity-100"
              >
                <ChevronLeft className="size-5" />
              </button>
            )}
            {title}
          </div>
          <ul className="min-h-44">
            {items.map((item) => (
              <li key={item.label} className="border-current/10 border-b">
                <MenuRow
                  item={item}
                  isDark={isDark}
                  onOpen={open}
                  onToggleDarkMode={turnOnDarkMode}
                />
              </li>
            ))}
          </ul>
        </div>
        {taps === 0 && <TapHint tone="light" className="-right-3 -bottom-8" />}
      </div>
      {isDark && (
        <>
          <p className="text-ink text-sm">
            다크 모드를 켜기 위해{" "}
            <strong className="text-seal">{taps}번</strong> 눌렀다.
          </p>
          <button
            type="button"
            onClick={restart}
            className="hanji rounded-xs border border-line bg-paper-solid px-4 py-2 text-ink-strong text-sm transition-colors hover:border-ink-faint hover:bg-paper-hover"
          >
            다시 하기
          </button>
        </>
      )}
    </DiagramPanel>
  );
}

type MenuRowProps = {
  item: MenuItem;
  isDark: boolean;
  onOpen: (label: string) => void;
  onToggleDarkMode: () => void;
};

/** 메뉴 한 줄. 하위 메뉴가 있으면 들어가고, 다크 모드 항목은 스위치로 그린다. */
function MenuRow({ item, isDark, onOpen, onToggleDarkMode }: MenuRowProps) {
  if (item.isDarkModeToggle) {
    return (
      <button
        type="button"
        role="switch"
        aria-checked={isDark}
        onClick={onToggleDarkMode}
        className="flex w-full items-center justify-between px-4 py-3"
      >
        {item.label}
        <span
          className={cn(
            "flex h-5 w-9 items-center rounded-full p-0.5 transition-colors",
            isDark ? "bg-seal" : "bg-stone-300",
          )}
        >
          <span
            className={cn(
              "size-4 rounded-full bg-white shadow transition-transform",
              isDark && "translate-x-4",
            )}
          />
        </span>
      </button>
    );
  }

  if (item.children) {
    return (
      <button
        type="button"
        onClick={() => onOpen(item.label)}
        className="flex w-full items-center justify-between px-4 py-3 hover:bg-current/5"
      >
        {item.label}
        <ChevronRight className="size-4 opacity-50" />
      </button>
    );
  }

  return <p className="px-4 py-3 opacity-60">{item.label}</p>;
}
