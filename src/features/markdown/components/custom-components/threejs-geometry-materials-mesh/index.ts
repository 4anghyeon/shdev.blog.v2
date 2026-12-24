import { lazy } from "react";

export const BufferGeometryExample = lazy(() =>
  import("./BufferGeometryExample").then((module) => ({
    default: module.BufferGeometryExample,
  })),
);

export const MaterialMapExample = lazy(() =>
  import("./MaterialMapExample").then((module) => ({
    default: module.MaterialMapExample,
  })),
);

export const VariousGeometryExample = lazy(() =>
  import("./VariousGeometryExample").then((module) => ({
    default: module.VariousGeometryExample,
  })),
);

export const VariousMaterialExample = lazy(() =>
  import("./VariousMaterialExample").then((module) => ({
    default: module.VariousMaterialExample,
  })),
);
