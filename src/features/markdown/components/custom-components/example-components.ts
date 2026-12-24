import { BookInfo } from "#/features/markdown/components/custom-components/BookInfo";
import { YoutubeIframe } from "#/features/markdown/components/custom-components/YoutubeIframe";
import { lazyNamed } from "#/shared/helper/lazy-named";

/** 본문에서 태그로 쓰는 컴포넌트. 글 전용 데모는 그 글을 열 때만 내려받도록 지연 로드한다. */
export const ExampleComponents = {
  BookInfo,
  YoutubeIframe,
  BufferGeometryExample: lazyNamed(
    () => import("./threejs-geometry-materials-mesh/BufferGeometryExample"),
    "BufferGeometryExample",
  ),
  MaterialMapExample: lazyNamed(
    () => import("./threejs-geometry-materials-mesh/MaterialMapExample"),
    "MaterialMapExample",
  ),
  VariousGeometryExample: lazyNamed(
    () => import("./threejs-geometry-materials-mesh/VariousGeometryExample"),
    "VariousGeometryExample",
  ),
  VariousMaterialExample: lazyNamed(
    () => import("./threejs-geometry-materials-mesh/VariousMaterialExample"),
    "VariousMaterialExample",
  ),
  AmbientLightDemo: lazyNamed(
    () => import("./threejs-about-lights/AmbientLightDemo"),
    "AmbientLightDemo",
  ),
  DirectionalLightDemo: lazyNamed(
    () => import("./threejs-about-lights/DirectionalLightDemo"),
    "DirectionalLightDemo",
  ),
  HemisphereLightDemo: lazyNamed(
    () => import("./threejs-about-lights/HemisphereLightDemo"),
    "HemisphereLightDemo",
  ),
  PointLightDemo: lazyNamed(
    () => import("./threejs-about-lights/PointLightDemo"),
    "PointLightDemo",
  ),
  RectAreaLightDemo: lazyNamed(
    () => import("./threejs-about-lights/RectAreaLightDemo"),
    "RectAreaLightDemo",
  ),
  SpotLightDemo: lazyNamed(
    () => import("./threejs-about-lights/SpotLightDemo"),
    "SpotLightDemo",
  ),
  TabindexExample01: lazyNamed(
    () => import("./tabindex/TabindexExample01"),
    "TabindexExample01",
  ),
  TabindexExample02: lazyNamed(
    () => import("./tabindex/TabindexExample02"),
    "TabindexExample02",
  ),
  HslExample1: lazyNamed(
    () => import("./what-is-oklch/HslExample1"),
    "HslExample1",
  ),
  OklchExample1: lazyNamed(
    () => import("./what-is-oklch/OklchExample1"),
    "OklchExample1",
  ),
  OklchExample2: lazyNamed(
    () => import("./what-is-oklch/OklchExample2"),
    "OklchExample2",
  ),
  OklchExample3: lazyNamed(
    () => import("./what-is-oklch/OklchExample3"),
    "OklchExample3",
  ),
  RgbExample1: lazyNamed(
    () => import("./what-is-oklch/RgbExample1"),
    "RgbExample1",
  ),
  RgbExample2: lazyNamed(
    () => import("./what-is-oklch/RgbExample2"),
    "RgbExample2",
  ),
  RgbQuiz: lazyNamed(() => import("./what-is-oklch/RgbQuiz"), "RgbQuiz"),
  ContainerQuerySolution: lazyNamed(
    () => import("./css-container-queries/ContainerQuerySolution"),
    "ContainerQuerySolution",
  ),
  MediaQueryProblem: lazyNamed(
    () => import("./css-container-queries/MediaQueryProblem"),
    "MediaQueryProblem",
  ),
  HickReactionTest: lazyNamed(
    () => import("./hicks-law/HickReactionTest"),
    "HickReactionTest",
  ),
  HiddenSettingDemo: lazyNamed(
    () => import("./hicks-law/HiddenSettingDemo"),
    "HiddenSettingDemo",
  ),
  ProgressiveDisclosureDemo: lazyNamed(
    () => import("./hicks-law/ProgressiveDisclosureDemo"),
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
