import * as THREE from 'three';

export interface SceneHandle {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  resize: () => void;
  setQuality: (high: boolean) => void;
  dispose: () => void;
}

export function createSceneManager(canvas: HTMLCanvasElement): SceneHandle {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  // Warm golden-hour Indian morning sky + atmospheric depth fog
  scene.background = new THREE.Color('#ffdca8');
  scene.fog = new THREE.Fog('#ffdca8', 48, 128);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.2, 160);
  camera.position.set(0, 4.1, 6.8);
  camera.lookAt(0, 1.35, -14);

  // Bright, cheap hemisphere + directional sun (no heavy real-time shadows for budget Android GPUs)
  const hemi = new THREE.HemisphereLight('#fff7ed', '#c28840', 0.95);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight('#fff4d6', 1.35);
  sun.position.set(16, 26, 12);
  scene.add(sun);

  const fill = new THREE.DirectionalLight('#bae6fd', 0.35);
  fill.position.set(-14, 10, -10);
  scene.add(fill);

  function resize(): void {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    // Widen FOV slightly on narrow portrait phones so all 3 lanes stay crisp and visible
    camera.fov = aspect < 0.75 ? 76 : aspect < 1.0 ? 68 : 58;
    camera.updateProjectionMatrix();
  }

  function setQuality(high: boolean): void {
    const maxDpr = high ? 2 : 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
  }

  resize();
  window.addEventListener('resize', resize);

  return {
    renderer,
    scene,
    camera,
    resize,
    setQuality,
    dispose() {
      window.removeEventListener('resize', resize);
      renderer.dispose();
    },
  };
}
