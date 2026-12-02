type NodeProps = {
  x: number;
  y: number;
  width: number;
  label: string;
};

const NODE_HEIGHT = 36;

/** SVG 안에 Fiber 하나를 그린다. x는 가운데 좌표다 */
function FiberNodeBox({ x, y, width, label }: NodeProps) {
  return (
    <g>
      <rect
        x={x - width / 2}
        y={y}
        width={width}
        height={NODE_HEIGHT}
        rx={2}
        className="fill-paper-solid stroke-line"
        strokeWidth={1}
      />
      <text
        x={x}
        y={y + NODE_HEIGHT / 2}
        textAnchor="middle"
        dominantBaseline="central"
        className="fill-ink-strong font-ubuntu-mono"
        fontSize={13}
      >
        {label}
      </text>
    </g>
  );
}

const LEGEND = [
  {
    name: "child",
    className: "text-pigment-indigo",
    description: "첫째 자식 하나만 가리킨다",
  },
  {
    name: "sibling",
    className: "text-pigment-celadon",
    description: "바로 다음 형제를 가리킨다",
  },
  {
    name: "return",
    className: "text-pigment-ochre",
    description: "작업을 마치고 돌아갈 부모를 가리킨다",
  },
];

const MARKERS = [
  { id: "fpt-child", className: "fill-pigment-indigo" },
  { id: "fpt-sibling", className: "fill-pigment-celadon" },
  { id: "fpt-return", className: "fill-pigment-ochre" },
];

/** ProductList 트리가 child, sibling, return 포인터로 연결된 모습을 보여준다 */
export function FiberPointerTree() {
  return (
    <div className="hanji space-y-4 rounded-xs border border-line bg-paper p-3 text-sm sm:p-5">
      <svg
        viewBox="0 0 480 280"
        className="mx-auto block w-full max-w-130"
        role="img"
        aria-label="ProductList, ul, ProductItem p1, ProductItem p2가 child, sibling, return 포인터로 연결된 Fiber 트리"
      >
        <defs>
          {MARKERS.map((marker) => (
            <marker
              key={marker.id}
              id={marker.id}
              viewBox="0 0 10 10"
              refX={9}
              refY={5}
              markerWidth={7}
              markerHeight={7}
              orient="auto-start-reverse"
            >
              <path d="M0 0 L10 5 L0 10 Z" className={marker.className} />
            </marker>
          ))}
        </defs>

        <g className="stroke-pigment-indigo" strokeWidth={1.5} fill="none">
          <line
            x1={226}
            y1={58}
            x2={226}
            y2={118}
            markerEnd="url(#fpt-child)"
          />
          <line
            x1={222}
            y1={160}
            x2={135}
            y2={218}
            markerEnd="url(#fpt-child)"
          />
        </g>

        <g
          className="stroke-pigment-ochre"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          fill="none"
        >
          <line
            x1={254}
            y1={118}
            x2={254}
            y2={58}
            markerEnd="url(#fpt-return)"
          />
          <line
            x1={164}
            y1={218}
            x2={251}
            y2={160}
            markerEnd="url(#fpt-return)"
          />
          <line
            x1={349}
            y1={218}
            x2={262}
            y2={160}
            markerEnd="url(#fpt-return)"
          />
        </g>

        <line
          x1={202}
          y1={238}
          x2={276}
          y2={238}
          className="stroke-pigment-celadon"
          strokeWidth={1.5}
          markerEnd="url(#fpt-sibling)"
        />

        <g fontSize={12}>
          <text x={214} y={92} textAnchor="end" className="fill-pigment-indigo">
            child
          </text>
          <text x={266} y={92} className="fill-pigment-ochre">
            return
          </text>
          <text
            x={160}
            y={180}
            textAnchor="end"
            className="fill-pigment-indigo"
          >
            child
          </text>
          <text x={322} y={194} className="fill-pigment-ochre">
            return
          </text>
          <text
            x={240}
            y={228}
            textAnchor="middle"
            className="fill-pigment-celadon"
          >
            sibling
          </text>
        </g>

        <FiberNodeBox x={240} y={20} width={140} label="ProductList" />
        <FiberNodeBox x={240} y={120} width={70} label="ul" />
        <FiberNodeBox x={120} y={220} width={160} label="ProductItem p1" />
        <FiberNodeBox x={360} y={220} width={160} label="ProductItem p2" />
      </svg>

      <ul className="space-y-1 border-line-subtle border-t pt-3 text-ink-muted text-xs">
        {LEGEND.map((item) => (
          <li key={item.name}>
            <span className={`font-semibold ${item.className}`}>
              {item.name}
            </span>
            : {item.description}
          </li>
        ))}
        <li>
          ul에서 p2로 가는 child는 없다. p2는 p1의 sibling을 따라가야 찾을 수
          있다
        </li>
      </ul>
    </div>
  );
}
