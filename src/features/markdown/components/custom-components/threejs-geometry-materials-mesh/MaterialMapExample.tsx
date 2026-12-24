import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { DemoCanvas } from "#/features/markdown/components/custom-components/DemoCanvas";
import { renderWhileVisible } from "#/features/markdown/utils/render-while-visible";

const loadTextures = (path: string) => {
  const loader = new THREE.TextureLoader();
  const color = loader.load(`${path}/pikachu.avif`);
  // 구의 보이는 면은 절반뿐이라, 두 번 반복해야 그림 한 장이 잘리지 않고 앞면에 들어온다
  color.wrapS = THREE.RepeatWrapping;
  color.repeat.x = 2;

  return {
    color,
    normal: loader.load(`${path}/pikachu.avif`),
    roughness: loader.load(`${path}/pikachu.avif`),
    ao: loader.load(`${path}/pikachu.avif`),
    height: loader.load(`${path}/pikachu.avif`),
  };
};

const createMaterial = (textures: any, type: string) => {
  switch (type) {
    case "map":
      return new THREE.MeshStandardMaterial({
        map: textures.color,
        side: THREE.DoubleSide,
      });
    case "normalMap":
      return new THREE.MeshStandardMaterial({
        normalMap: textures.color,
        normalScale: new THREE.Vector2(1, 1),
      });
    case "roughnessMap":
      return new THREE.MeshStandardMaterial({
        roughnessMap: textures.color,
        roughness: 1.0,
      });
    default:
      return new THREE.MeshBasicMaterial({ color: 0xff0000 });
  }
};

const Shape3D = ({ materialType }: { materialType: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const texturesRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    if (rendererRef.current) {
      rendererRef.current.dispose();
      rendererRef.current.forceContextLoss();

      rendererRef.current = null;
    }
    if (containerRef.current) {
      const oldCanvas = containerRef.current.querySelector("canvas");
      if (oldCanvas) {
        containerRef.current.removeChild(oldCanvas);
      }
    }

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0xf0f0f0);

    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(
      containerRef.current.clientWidth,
      containerRef.current.clientWidth,
    );
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    const textures = loadTextures("/images/example");
    texturesRef.current = textures;
    const material = createMaterial(textures, materialType);

    const geometry = new THREE.SphereGeometry(1, 64, 64);
    geometry.setAttribute(
      "uv2",
      new THREE.BufferAttribute(geometry.attributes.uv.array, 2),
    );

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    const stopRendering = renderWhileVisible(renderer.domElement, () => {
      mesh.rotation.y += 0.005;
      controls.update();
      renderer.render(scene, camera);
    });

    const handleResize = () => {
      if (!containerRef.current || !renderer) return;
      renderer.setSize(
        containerRef.current.clientWidth,
        containerRef.current.clientWidth,
      );
    };

    window.addEventListener("resize", handleResize);

    return () => {
      stopRendering();

      if (controlsRef.current) {
        controlsRef.current.dispose();
        controlsRef.current = null;
      }

      if (texturesRef.current) {
        Object.values(texturesRef.current).forEach((texture: any) => {
          if (texture?.dispose) {
            texture.dispose();
          }
        });
        texturesRef.current = null;
      }

      if (geometry) geometry.dispose();
      if (material) material.dispose();

      if (sceneRef.current) {
        sceneRef.current.traverse((object) => {
          if (object instanceof THREE.Mesh) {
            if (object.geometry) object.geometry.dispose();
            if (Array.isArray(object.material)) {
              // biome-ignore lint/suspicious/useIterableCallbackReturn: <>
              object.material.forEach((mat) => mat.dispose());
            } else if (object.material) {
              object.material.dispose();
            }
          }
        });
        sceneRef.current = null;
      }

      if (rendererRef.current) {
        rendererRef.current.dispose();
        rendererRef.current.forceContextLoss();
        rendererRef.current = null;
      }

      window.removeEventListener("resize", handleResize);
    };
  }, [materialType]);

  return (
    <div className="flex flex-col items-center justify-center">
      <DemoCanvas ref={containerRef} className="aspect-square" />
      <p className="mt-2 text-center font-semibold text-sm">{`Mesh${materialType}`}</p>
    </div>
  );
};

export const MaterialMapExample = () => {
  const materials = ["map", "normalMap", "roughnessMap"];

  return (
    <div className="container mx-auto p-1">
      <div className="grid grid-cols-1 gap-1 sm:grid-cols-3 md:gap-4">
        {materials.map((type) => (
          <div key={type} className="aspect-square p-1 md:p-4">
            <Shape3D materialType={type} />
          </div>
        ))}
      </div>
    </div>
  );
};
