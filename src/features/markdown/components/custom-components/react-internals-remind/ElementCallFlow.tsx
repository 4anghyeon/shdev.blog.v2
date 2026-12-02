import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";

/** reconciler가 컴포넌트를 호출하고 React 엘리먼트 트리를 반환값으로 받는 흐름을 보여준다 */
export function ElementCallFlow() {
  return (
    <div className="hanji space-y-3 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <section className="rounded-xs border border-line-subtle p-3">
        <p className="mb-1 font-semibold text-ink-muted text-xs">빌드 시점</p>
        <p className="text-ink">
          <span className="font-semibold text-ink-strong">컴파일러</span>가
          JSX를 <code>jsx()</code> 호출 코드로 바꿔 둔다
        </p>
      </section>

      <section className="rounded-xs border border-line-subtle p-3 sm:p-4">
        <p className="mb-3 font-semibold text-ink-muted text-xs">런타임</p>
        <div className="grid items-center gap-2 sm:grid-cols-[1fr_auto_1.4fr]">
          <div className="rounded-xs border border-seal-line bg-seal-surface p-3 text-center">
            <p className="font-semibold text-seal">reconciler</p>
            <p className="text-ink-muted text-xs">react-reconciler</p>
          </div>

          <div className="flex flex-col items-center gap-1.5 whitespace-nowrap py-1 text-ink-muted text-xs sm:items-start sm:gap-3 sm:py-0">
            <span className="flex items-center gap-1">
              <ArrowDown className="size-4 text-pigment-indigo sm:hidden" />
              <span className="font-ubuntu-mono">ProductList(props)</span>
              <span>호출</span>
              <ArrowRight className="hidden size-4 text-pigment-indigo sm:block" />
            </span>
            <span className="flex items-center gap-1">
              <ArrowUp className="size-4 text-pigment-celadon sm:hidden" />
              <ArrowLeft className="hidden size-4 text-pigment-celadon sm:block" />
              <span>React 엘리먼트 트리 반환</span>
            </span>
          </div>

          <div className="rounded-xs border border-line bg-paper-solid p-3">
            <p className="mb-2 font-semibold text-ink-strong">
              ProductList 실행
            </p>
            <ul className="space-y-1.5 font-ubuntu-mono text-xs">
              <li className="rounded-xs border border-line-subtle bg-paper-solid px-2 py-1 text-ink">
                jsx(ProductItem, ...)
              </li>
              <li className="rounded-xs border border-line-subtle bg-paper-solid px-2 py-1 text-ink">
                jsx('ul', ...)
              </li>
            </ul>
            <p className="mt-2 text-ink-muted text-xs">
              react 패키지의 jsx()가 React 엘리먼트 객체를 만든다
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
