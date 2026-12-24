import type { ReactNode } from "react";
import { DemoSpinner } from "#/features/markdown/components/custom-components/DemoSpinner";
import type { ExampleComponents } from "#/features/markdown/components/custom-components/example-components";
import { cn } from "#/shared/lib/tailwind";

const GEOMETRIES = ["box", "sphere", "plane", "cylinder", "cone", "torus"];
const MATERIALS = ["first", "second", "third"];

interface LightDemoSkeletonProps {
  className: string;
}

function LightDemoSkeleton({ className }: LightDemoSkeletonProps) {
  return (
    <div className="pb-4">
      <DemoSpinner className={cn("rounded-lg bg-gray-900", className)} />
    </div>
  );
}

function GeometryGridSkeleton() {
  return (
    <div className="container mx-auto p-1 md:p-8">
      <div className="grid grid-cols-3 gap-2 md:gap-6">
        {GEOMETRIES.map((name) => (
          <DemoSpinner key={name} className="aspect-square" />
        ))}
      </div>
    </div>
  );
}

function MaterialGridSkeleton() {
  return (
    <div className="container mx-auto p-1">
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 md:gap-4">
        {MATERIALS.map((name) => (
          <div key={name} className="aspect-square p-1 md:p-4">
            <DemoSpinner className="aspect-square" />
            <div className="mt-2 h-5" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** 데모를 내려받는 동안 보여줄 자리표시. 데모가 뜰 때 글이 밀리지 않도록 실제 데모와 높이를 맞춘다. */
export const ExampleSkeletons: Partial<
  Record<keyof typeof ExampleComponents, ReactNode>
> = {
  AmbientLightDemo: <LightDemoSkeleton className="h-[449px]" />,
  DirectionalLightDemo: (
    <LightDemoSkeleton className="h-[709px] md:h-[514px]" />
  ),
  HemisphereLightDemo: <LightDemoSkeleton className="h-[628px] md:h-[526px]" />,
  PointLightDemo: <LightDemoSkeleton className="h-[841px] md:h-[580px]" />,
  RectAreaLightDemo: <LightDemoSkeleton className="h-[580px] md:h-[449px]" />,
  SpotLightDemo: <LightDemoSkeleton className="h-[1103px] md:h-[711px]" />,
  BufferGeometryExample: <DemoSpinner className="h-75" />,
  VariousGeometryExample: <GeometryGridSkeleton />,
  VariousMaterialExample: <MaterialGridSkeleton />,
  MaterialMapExample: <MaterialGridSkeleton />,
};
