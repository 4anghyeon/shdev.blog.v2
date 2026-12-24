import { BookInfo } from "#/features/markdown/components/custom-components/BookInfo";
import { YoutubeIframe } from "#/features/markdown/components/custom-components/YoutubeIframe";
import { lazyNamed } from "#/shared/helper/lazy-named";

const loadThreeJSGeometry = () => import("./threejs-geometry-materials-mesh");
const loadThreeJSLights = () => import("./threejs-about-lights");
const loadTabindex = () => import("./tabindex");
const loadOklch = () => import("./what-is-oklch");
const loadContainerQueries = () => import("./css-container-queries");
const loadHicksLaw = () => import("./hicks-law");

/** 본문에서 태그로 쓰는 컴포넌트. 글 전용 데모는 그 글을 열 때만 내려받도록 지연 로드한다. */
export const ExampleComponents = {
  BookInfo,
  YoutubeIframe,
  BufferGeometryExample: lazyNamed(
    loadThreeJSGeometry,
    "BufferGeometryExample",
  ),
  MaterialMapExample: lazyNamed(loadThreeJSGeometry, "MaterialMapExample"),
  VariousGeometryExample: lazyNamed(
    loadThreeJSGeometry,
    "VariousGeometryExample",
  ),
  VariousMaterialExample: lazyNamed(
    loadThreeJSGeometry,
    "VariousMaterialExample",
  ),
  AmbientLightDemo: lazyNamed(loadThreeJSLights, "AmbientLightDemo"),
  DirectionalLightDemo: lazyNamed(loadThreeJSLights, "DirectionalLightDemo"),
  HemisphereLightDemo: lazyNamed(loadThreeJSLights, "HemisphereLightDemo"),
  PointLightDemo: lazyNamed(loadThreeJSLights, "PointLightDemo"),
  RectAreaLightDemo: lazyNamed(loadThreeJSLights, "RectAreaLightDemo"),
  SpotLightDemo: lazyNamed(loadThreeJSLights, "SpotLightDemo"),
  TabindexExample01: lazyNamed(loadTabindex, "TabindexExample01"),
  TabindexExample02: lazyNamed(loadTabindex, "TabindexExample02"),
  HslExample1: lazyNamed(loadOklch, "HslExample1"),
  OklchExample1: lazyNamed(loadOklch, "OklchExample1"),
  OklchExample2: lazyNamed(loadOklch, "OklchExample2"),
  OklchExample3: lazyNamed(loadOklch, "OklchExample3"),
  RgbExample1: lazyNamed(loadOklch, "RgbExample1"),
  RgbExample2: lazyNamed(loadOklch, "RgbExample2"),
  RgbQuiz: lazyNamed(loadOklch, "RgbQuiz"),
  ContainerQuerySolution: lazyNamed(
    loadContainerQueries,
    "ContainerQuerySolution",
  ),
  MediaQueryProblem: lazyNamed(loadContainerQueries, "MediaQueryProblem"),
  HickReactionTest: lazyNamed(loadHicksLaw, "HickReactionTest"),
  HiddenSettingDemo: lazyNamed(loadHicksLaw, "HiddenSettingDemo"),
  ProgressiveDisclosureDemo: lazyNamed(
    loadHicksLaw,
    "ProgressiveDisclosureDemo",
  ),
  DiffExample: lazyNamed(
    () => import("./css-font-variant-numeric-guide/DiffExample"),
    "DiffExample",
  ),
  PromiseRaceRenderingQuiz: lazyNamed(
    () =>
      import(
        "./multiparadigm-async-programming-guide/PromiseRaceRenderingQuiz"
      ),
    "PromiseRaceRenderingQuiz",
  ),
  CommitPhaseStepper: lazyNamed(
    () => import("./react-internals-remind/CommitPhaseStepper"),
    "CommitPhaseStepper",
  ),
  ElementCallFlow: lazyNamed(
    () => import("./react-internals-remind/ElementCallFlow"),
    "ElementCallFlow",
  ),
  ElementTreeDiagram: lazyNamed(
    () => import("./react-internals-remind/ElementTreeDiagram"),
    "ElementTreeDiagram",
  ),
  FiberDoubleTree: lazyNamed(
    () => import("./react-internals-remind/FiberDoubleTree"),
    "FiberDoubleTree",
  ),
  FiberPointerTree: lazyNamed(
    () => import("./react-internals-remind/FiberPointerTree"),
    "FiberPointerTree",
  ),
  FiberWorkLoopStepper: lazyNamed(
    () => import("./react-internals-remind/FiberWorkLoopStepper"),
    "FiberWorkLoopStepper",
  ),
  HookSlotsDemo: lazyNamed(
    () => import("./react-internals-remind/HookSlotsDemo"),
    "HookSlotsDemo",
  ),
  LaneBitsDiagram: lazyNamed(
    () => import("./react-internals-remind/LaneBitsDiagram"),
    "LaneBitsDiagram",
  ),
  LaneMarkTree: lazyNamed(
    () => import("./react-internals-remind/LaneMarkTree"),
    "LaneMarkTree",
  ),
  RenderFlowOverview: lazyNamed(
    () => import("./react-internals-remind/RenderFlowOverview"),
    "RenderFlowOverview",
  ),
  RenderScheduleTimeline: lazyNamed(
    () => import("./react-internals-remind/RenderScheduleTimeline"),
    "RenderScheduleTimeline",
  ),
  SeriesSummarySteps: lazyNamed(
    () => import("./react-internals-remind/SeriesSummarySteps"),
    "SeriesSummarySteps",
  ),
  StreamingBoundaryStepper: lazyNamed(
    () => import("./react-internals-remind/StreamingBoundaryStepper"),
    "StreamingBoundaryStepper",
  ),
  TransitionSearchDemo: lazyNamed(
    () => import("./react-internals-remind/TransitionSearchDemo"),
    "TransitionSearchDemo",
  ),
};
