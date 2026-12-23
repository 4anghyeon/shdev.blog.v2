import { BookInfo } from "#/features/markdown/components/custom-components/BookInfo";
import { DiffExample } from "#/features/markdown/components/custom-components/css-font-variant-numeric-guide/DiffExample";
import { PromiseRaceRenderingQuiz } from "#/features/markdown/components/custom-components/multiparadigm-async-programming-guide/PromiseRaceRenderingQuiz";
import { CommitPhaseStepper } from "#/features/markdown/components/custom-components/react-internals-remind/CommitPhaseStepper";
import { ElementCallFlow } from "#/features/markdown/components/custom-components/react-internals-remind/ElementCallFlow";
import { ElementTreeDiagram } from "#/features/markdown/components/custom-components/react-internals-remind/ElementTreeDiagram";
import { FiberDoubleTree } from "#/features/markdown/components/custom-components/react-internals-remind/FiberDoubleTree";
import { FiberPointerTree } from "#/features/markdown/components/custom-components/react-internals-remind/FiberPointerTree";
import { FiberWorkLoopStepper } from "#/features/markdown/components/custom-components/react-internals-remind/FiberWorkLoopStepper";
import { HookSlotsDemo } from "#/features/markdown/components/custom-components/react-internals-remind/HookSlotsDemo";
import { LaneBitsDiagram } from "#/features/markdown/components/custom-components/react-internals-remind/LaneBitsDiagram";
import { LaneMarkTree } from "#/features/markdown/components/custom-components/react-internals-remind/LaneMarkTree";
import { RenderFlowOverview } from "#/features/markdown/components/custom-components/react-internals-remind/RenderFlowOverview";
import { RenderScheduleTimeline } from "#/features/markdown/components/custom-components/react-internals-remind/RenderScheduleTimeline";
import { SeriesSummarySteps } from "#/features/markdown/components/custom-components/react-internals-remind/SeriesSummarySteps";
import { StreamingBoundaryStepper } from "#/features/markdown/components/custom-components/react-internals-remind/StreamingBoundaryStepper";
import { TransitionSearchDemo } from "#/features/markdown/components/custom-components/react-internals-remind/TransitionSearchDemo";
import { YoutubeIframe } from "#/features/markdown/components/custom-components/YoutubeIframe";
import * as CssContainerQueries from "./css-container-queries";
import * as HicksLaw from "./hicks-law";
import * as Tabindex from "./tabindex";
import * as ThreeJSAboutLights from "./threejs-about-lights";
import * as ThreeJSGeometryMaterialsMesh from "./threejs-geometry-materials-mesh";
import * as WhatIsOklch from "./what-is-oklch";

export const ExampleComponents = {
  ...ThreeJSGeometryMaterialsMesh,
  ...ThreeJSAboutLights,
  ...Tabindex,
  ...WhatIsOklch,
  ...CssContainerQueries,
  ...HicksLaw,
  BookInfo,
  DiffExample,
  RenderFlowOverview,
  RenderScheduleTimeline,
  CommitPhaseStepper,
  ElementCallFlow,
  ElementTreeDiagram,
  FiberDoubleTree,
  FiberPointerTree,
  FiberWorkLoopStepper,
  HookSlotsDemo,
  LaneBitsDiagram,
  LaneMarkTree,
  SeriesSummarySteps,
  StreamingBoundaryStepper,
  TransitionSearchDemo,
  YoutubeIframe,
  PromiseRaceRenderingQuiz,
};
