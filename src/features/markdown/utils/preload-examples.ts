import { ExampleComponents } from "#/features/markdown/components/custom-components/example-components";
import { ExampleSkeletons } from "#/features/markdown/components/custom-components/example-skeletons";

/** 본문에 쓰인 데모를 미리 받는다. 자리표시가 있는 무거운 데모는 글이 늦게 뜨지 않도록 제외한다. */
export const preloadExamples = async (markup: string) => {
  const preloads = Object.entries(ExampleComponents).flatMap(
    ([name, component]) => {
      const isUsed = new RegExp(`<${name}[\\s/>]`, "i").test(markup);
      if (!isUsed || name in ExampleSkeletons || !("preload" in component))
        return [];
      return [component.preload()];
    },
  );

  await Promise.allSettled(preloads);
};
