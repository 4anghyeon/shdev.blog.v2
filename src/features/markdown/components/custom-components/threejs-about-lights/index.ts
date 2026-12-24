import { lazy } from "react";

export const AmbientLightDemo = lazy(() =>
  import("./AmbientLightDemo").then((module) => ({
    default: module.AmbientLightDemo,
  })),
);

export const DirectionalLightDemo = lazy(() =>
  import("./DirectionalLightDemo").then((module) => ({
    default: module.DirectionalLightDemo,
  })),
);

export const HemisphereLightDemo = lazy(() =>
  import("./HemisphereLightDemo").then((module) => ({
    default: module.HemisphereLightDemo,
  })),
);

export const PointLightDemo = lazy(() =>
  import("./PointLightDemo").then((module) => ({
    default: module.PointLightDemo,
  })),
);

export const RectAreaLightDemo = lazy(() =>
  import("./RectAreaLightDemo").then((module) => ({
    default: module.RectAreaLightDemo,
  })),
);

export const SpotLightDemo = lazy(() =>
  import("./SpotLightDemo").then((module) => ({
    default: module.SpotLightDemo,
  })),
);
