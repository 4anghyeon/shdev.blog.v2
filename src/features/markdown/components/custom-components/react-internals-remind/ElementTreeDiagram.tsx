import { cn } from "#/shared/lib/tailwind";

type ElementNodeProps = {
  typeLabel: string;
  typeKind: "string" | "function";
  elementKey: string;
};

/** React 엘리먼트 하나의 type과 key를 보여주는 박스 */
function ElementNode({ typeLabel, typeKind, elementKey }: ElementNodeProps) {
  const isFunction = typeKind === "function";

  return (
    <div
      className={cn(
        "w-fit rounded-xs border px-3 py-2 font-ubuntu-mono text-xs",
        isFunction
          ? "border-pigment-celadon bg-paper-solid"
          : "border-line bg-paper-solid",
      )}
    >
      <p className="text-ink">
        type:{" "}
        <span
          className={cn(
            "font-semibold",
            isFunction ? "text-pigment-celadon" : "text-ink-strong",
          )}
        >
          {typeLabel}
        </span>
      </p>
      <p className="text-ink-muted">key: {elementKey}</p>
    </div>
  );
}

/** ProductList가 반환하는 React 엘리먼트 트리를 type 종류별로 구분해 보여준다 */
export function ElementTreeDiagram() {
  return (
    <div className="hanji space-y-4 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <div>
        <ElementNode typeLabel="'ul'" typeKind="string" elementKey="null" />
        <ul className="mt-2 ml-5 space-y-2 border-line border-l pl-5">
          {["p1", "p2"].map((key) => (
            <li key={key} className="relative">
              <span className="absolute top-1/2 -left-5 w-4 border-line border-t" />
              <ElementNode
                typeLabel="ProductItem"
                typeKind="function"
                elementKey={`'${key}'`}
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-4 border-line-subtle border-t pt-3 text-ink-muted text-xs">
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-xs border border-line bg-paper-solid" />
          문자열 type: HTML 태그
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-3 rounded-xs border border-pigment-celadon bg-paper-solid" />
          함수 type: 컴포넌트 함수 참조
        </span>
      </div>
    </div>
  );
}
