import * as THREE from 'three';
import type { TextureLibrary } from './textures';

export interface SceneHandle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  sunLight: THREE.DirectionalLight;
  resize: () => void;
  setQuality: (high: boolean) => void;
  dispose: () => void;
}

export function createSceneManager(canvas: HTMLCanvasElement, textures: TextureLibrary): SceneHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  // Atmospheric golden-morning haze fading seamlessly into the sky dome horizon
  scene.fog = new THREE.FogExp2('#f4cfa0', 0.0115);

  // Gradient sky dome with horizon sun glow & wispy clouds
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(148, 24, 16),
    new THREE.MeshBasicMaterial({
      map: textures.skyDome,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    }),
  );
  skyDome.rotation.y = -Math.PI / 2;
  scene.add(skyDome);

  const camera = new THREE.PerspectiveCamera(58, 1, 0.2, 180);
  camera.position.set(0, 3.85, 6.6);
  camera.lookAt(0, 1.35, -16);

  // Warm sunlit morning bounce + crisp angled key sun casting soft shadows
  const hemi = new THREE.HemisphereLight('#b5dcfa', '#b88248', 0.85);
  scene.add(hemi);

  const sunLight = new THREE.DirectionalLight('#fff1cf', 1.75);
  sunLight.position.set(14, 24, 10);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 4;
  sunLight.shadow.camera.far = 75;
  sunLight.shadow.camera.left = -18;
  sunLight.shadow.camera.right = 18;
  sunLight.shadow.camera.top = 26;
  sunLight.shadow.camera.bottom = -26;
  sunLight.shadow.bias = -0.0008;
  scene.add(sunLight);

  // Cool sky rim light separating dark scooters/autos from warm street fog
  const rim = new THREE.DirectionalLight('#9bd0f5', 0.45);
  rim.position.set(-14, 10, -18);
  scene.add(rim);

  function resize(): void {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    // Widen FOV slightly on narrow portrait phones so all 3 lanes stay crisp and visible
    camera.fov = aspect < 0.75 ? 74 : aspect < 1.0 ? 66 : 56;
    camera.updateProjectionMatrix();
  }

  function setQuality(high: boolean): void {
    const maxDpr = high ? 2 : 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    renderer.shadowMap.enabled = high;
    sunLight.castShadow = high;
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    renderer,
    scene,
    camera,
    sunLight,
    resize,
    setQuality,
    dispose() {
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
