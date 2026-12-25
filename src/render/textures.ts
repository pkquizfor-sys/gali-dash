import * as THREE from 'three';

const SIGN_DATA = [
  { name: 'SHARMA KIRANA', sub: 'DAILY NEEDS • MASALA', bg: '#fff3c4', border: '#c0392b', fg: '#7f1d1d' },
  { name: 'BHOLA DAIRY', sub: 'FRESH MILK • PANEER', bg: '#e0f2fe', border: '#0369a1', fg: '#0c4a6e' },
  { name: 'CHAI POINT', sub: 'CUTTING CHAI • BUN MASKA', bg: '#ffedd5', border: '#c2410c', fg: '#7c2d12' },
  { name: 'LUCKY TAILORS', sub: 'KURTA • ALTERATION', bg: '#fce7f3', border: '#be185d', fg: '#831843' },
  { name: 'GUPTA MOBILES', sub: 'RECHARGE • COVERS', bg: '#ede9fe', border: '#6d28d9', fg: '#4c1d95' },
  { name: 'RAJU SWEETS', sub: 'JALEBI • SAMOSA • LASSI', bg: '#fef08a', border: '#b45309', fg: '#78350f' },
  { name: 'BALAJI FRUITS', sub: 'MANGO • BANANA • APPLE', bg: '#dcfce7', border: '#15803d', fg: '#14532d' },
  { name: 'SHREE MEDICAL', sub: 'CHEMIST • OPEN 24x7', bg: '#ffffff', border: '#0f766e', fg: '#115e59' },
  { name: 'METRO BARBER', sub: 'HAIRCUT • A/C SALON', bg: '#fee2e2', border: '#dc2626', fg: '#7f1d1d' },
  { name: 'DESI BAKERY', sub: 'RUSK • PUFF • CAKE', bg: '#fef3c7', border: '#d97706', fg: '#92400e' },
];

export interface TextureLibrary {
  road: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  signs: THREE.CanvasTexture[];
  shadowBlob: THREE.CanvasTexture;
  stripeAwnings: THREE.CanvasTexture[];
  dispose: () => void;
}

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function createRoadTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  // Warm dusty asphalt base
  ctx.fillStyle = '#3b3c42';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle grain speckles
  for (let i = 0; i < 2200; i++) {
    const x = (i * 73) % 512;
    const y = (i * 151 + Math.floor(i / 7) * 19) % 512;
    const shade = i % 3 === 0 ? '#4d4f58' : '#2e2f34';
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 2, 2);
  }

  // Dusty terracotta edges near gutters
  const leftDust = ctx.createLinearGradient(0, 0, 68, 0);
  leftDust.addColorStop(0, 'rgba(194, 146, 98, 0.72)');
  leftDust.addColorStop(1, 'rgba(194, 146, 98, 0)');
  ctx.fillStyle = leftDust;
  ctx.fillRect(0, 0, 68, 512);

  const rightDust = ctx.createLinearGradient(444, 0, 512, 0);
  rightDust.addColorStop(0, 'rgba(194, 146, 98, 0)');
  rightDust.addColorStop(1, 'rgba(194, 146, 98, 0.72)');
  ctx.fillStyle = rightDust;
  ctx.fillRect(444, 0, 68, 512);

  // Dashed lane separators for the 3-lane market corridor
  ctx.fillStyle = 'rgba(255, 240, 200, 0.55)';
  for (const x of [169, 339]) {
    for (let y = 18; y < 512; y += 84) {
      ctx.fillRect(x, y, 6, 42);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

function createSidewalkTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#d7c3a3';
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#b99f79';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 128; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 128);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(128, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createSignTexture(info: (typeof SIGN_DATA)[number]): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 160);
  ctx.fillStyle = info.bg;
  ctx.fillRect(0, 0, 512, 160);

  ctx.strokeStyle = info.border;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 498, 146);

  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 120);

  ctx.fillStyle = info.fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 50px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(info.name, 256, 66);

  ctx.fillStyle = info.fg;
  ctx.font = '800 24px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(info.sub, 256, 114);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStripeAwning(primary: string, secondary: string): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 64);
  for (let x = 0; x < 128; x += 32) {
    ctx.fillStyle = (x / 32) % 2 === 0 ? primary : secondary;
    ctx.fillRect(x, 0, 32, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createShadowBlobTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  grad.addColorStop(0, 'rgba(20, 14, 12, 0.52)');
  grad.addColorStop(0.55, 'rgba(20, 14, 12, 0.24)');
  grad.addColorStop(1, 'rgba(20, 14, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createTextureLibrary(): TextureLibrary {
  const road = createRoadTexture();
  const sidewalk = createSidewalkTexture();
  const signs = SIGN_DATA.map(createSignTexture);
  const shadowBlob = createShadowBlobTexture();
  const stripeAwnings = [
    createStripeAwning('#e11d48', '#fef3c7'),
    createStripeAwning('#0d9488', '#fef9c3'),
    createStripeAwning('#ea580c', '#fff7ed'),
    createStripeAwning('#2563eb', '#eff6ff'),
  ];

  return {
    road,
    sidewalk,
    signs,
    shadowBlob,
    stripeAwnings,
    dispose() {
      road.dispose();
      sidewalk.dispose();
      shadowBlob.dispose();
      signs.forEach((s) => s.dispose());
      stripeAwnings.forEach((a) => a.dispose());
    },
  };
}
