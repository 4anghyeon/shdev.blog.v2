import { type ComponentType, lazy } from "react";

/** 이름으로 내보낸 컴포넌트를 처음 그릴 때 불러온다. */
export const lazyNamed = <Name extends string, Props>(
  load: () => Promise<Record<Name, ComponentType<Props>>>,
  name: Name,
) => lazy(async () => ({ default: (await load())[name] }));
