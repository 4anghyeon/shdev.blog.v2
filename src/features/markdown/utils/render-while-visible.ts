/** 요소가 화면에 보이거나 가까이 있는 동안에만 매 프레임 그린다. 반환된 함수를 호출하면 완전히 멈춘다. */
export const renderWhileVisible = (
  element: Element,
  renderFrame: () => void,
) => {
  let frameId: number | null = null;

  const loop = () => {
    frameId = requestAnimationFrame(loop);
    renderFrame();
  };

  const pause = () => {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const isVisible = entries.at(-1)?.isIntersecting ?? false;
      if (!isVisible) pause();
      else if (frameId === null) loop();
    },
    { rootMargin: "200px 0px" },
  );
  observer.observe(element);

  return () => {
    observer.disconnect();
    pause();
  };
};
