import { once } from "es-toolkit";
import { type ComponentType, createElement, use } from "react";

/** 이름으로 내보낸 컴포넌트를 처음 그릴 때 불러온다. `preload`로 미리 받아 두면 Suspense의 대체 화면 없이 바로 그린다. */
export const lazyNamed = <Name extends string, Props extends object>(
  load: () => Promise<Record<Name, ComponentType<Props>>>,
  name: Name,
) => {
  let loaded: ComponentType<Props> | undefined;

  const preload = once(async () => {
    const component = (await load())[name];
    loaded = component;
    return component;
  });

  function LazyNamed(props: Props) {
    // React는 이미 끝난 Promise도 처음 읽을 때 한 번 멈추므로, 받아 둔 컴포넌트는 Promise를 거치지 않는다
    const Component = loaded ?? use(preload());
    return createElement(Component, props);
  }

  return Object.assign(LazyNamed, { preload });
};
