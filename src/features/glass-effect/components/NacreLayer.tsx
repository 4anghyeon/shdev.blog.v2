import { useEffect, useEffectEvent, useRef } from "react";
import glass from "#/features/glass-effect/glass-effect.module.css";
import type { NacreScene } from "#/features/glass-effect/helper/nacre-scene";
import { useTheme } from "#/features/theme/provider/ThemeProvider";

/** 자개 효과 캔버스. three.js가 첫 로드를 늦추지 않도록 장면 코드는 마운트된 뒤에 불러온다. */
export function NacreLayer() {
  const { isDark } = useTheme();

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<NacreScene | null>(null);

  const startScene = useEffectEvent((scene: NacreScene) => {
    sceneRef.current = scene;
    scene.setDark(isDark);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let ignore = false;

    import("#/features/glass-effect/helper/nacre-scene")
      .then(({ createNacreScene }) => {
        if (!ignore) startScene(createNacreScene(canvas));
      })
      // 불러오지 못하면 자개 효과 없이 투명 유리만 남긴다
      .catch(() => {});

    return () => {
      ignore = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.setDark(isDark);
  }, [isDark]);

  return <canvas ref={canvasRef} className={glass.nacre} aria-hidden />;
}
