import * as THREE from 'three';

const SIGN_DATA = [
  { name: 'SHARMA KIRANA', sub: 'DAILY NEEDS • MASALA • ATTA', phone: 'OPEN 7AM–10PM', bg: '#fff3c4', border: '#b91c1c', fg: '#7f1d1d', accent: '#f59e0b' },
  { name: 'BHOLA DAIRY', sub: 'FRESH MILK • DAHI • PANEER', phone: 'HOME DELIVERY', bg: '#e0f2fe', border: '#0369a1', fg: '#0c4a6e', accent: '#38bdf8' },
  { name: 'CHAI POINT', sub: 'MASALA CHAI • BUN MASKA', phone: '₹15 CUTTING', bg: '#ffedd5', border: '#c2410c', fg: '#7c2d12', accent: '#fb923c' },
  { name: 'LUCKY TAILORS', sub: 'KURTA • SHIRT • ALTERATION', phone: 'READY IN 2 DAYS', bg: '#fce7f3', border: '#be185d', fg: '#831843', accent: '#f472b6' },
  { name: 'GUPTA MOBILES', sub: 'RECHARGE • COVERS • GLASS', phone: 'REPAIR HERE', bg: '#ede9fe', border: '#6d28d9', fg: '#4c1d95', accent: '#a78bfa' },
  { name: 'RAJU SWEETS', sub: 'GARAM JALEBI • SAMOSA • LASSI', phone: 'PURE DESI GHEE', bg: '#fef08a', border: '#b45309', fg: '#78350f', accent: '#f97316' },
  { name: 'BALAJI FRUITS', sub: 'MANGO • BANANA • COCONUT', phone: 'FRESH MANDI', bg: '#dcfce7', border: '#15803d', fg: '#14532d', accent: '#22c55e' },
  { name: 'SHREE MEDICAL', sub: 'CHEMIST • SURGICAL • 24x7', phone: 'FREE BP CHECK', bg: '#f8fafc', border: '#0f766e', fg: '#115e59', accent: '#ef4444' },
  { name: 'METRO BARBER', sub: 'HAIRCUT • BEARD • A/C SALON', phone: 'EST. 1998', bg: '#fee2e2', border: '#dc2626', fg: '#7f1d1d', accent: '#1e293b' },
  { name: 'DESI BAKERY', sub: 'KHARIS • RUSK • PUFF • CAKE', phone: 'FRESH OVEN', bg: '#fef3c7', border: '#d97706', fg: '#78350f', accent: '#ea580c' },
];

export const WALL_COLORS = [
  '#f0d0a0', // warm sandstone
  '#e7b58a', // peach terracotta
  '#a5cec0', // faded mint
  '#e8c0cc', // dusty rose
  '#bcd0ea', // powder blue
  '#edd68c', // turmeric cream
  '#d7c3b2', // weathered beige
];

export interface TextureLibrary {
  skyDome: THREE.CanvasTexture;
  road: THREE.CanvasTexture;
  roadBump: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  curb: THREE.CanvasTexture;
  shutter: THREE.CanvasTexture;
  shutterBump: THREE.CanvasTexture;
  wallBump: THREE.CanvasTexture;
  walls: THREE.CanvasTexture[];
  signs: THREE.CanvasTexture[];
  autoBackPlate: THREE.CanvasTexture;
  scooterPlate: THREE.CanvasTexture;
  courierBag: THREE.CanvasTexture;
  zebraCrossing: THREE.CanvasTexture;
  shadowBlob: THREE.CanvasTexture;
  dustPuff: THREE.CanvasTexture;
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

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createSkyDomeTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 512);
  // Warm golden-morning Indian sky transitioning from crisp azure zenith to hazy peach horizon
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, '#3a86b8');
  grad.addColorStop(0.28, '#7cb8db');
  grad.addColorStop(0.47, '#ffe0b2');
  grad.addColorStop(0.55, '#ffcc80');
  grad.addColorStop(0.68, '#f0d0a0');
  grad.addColorStop(1.0, '#c8a172');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Soft sunlit halo directly ahead of the lane (horizon sun glow)
  const sunGlow = ctx.createRadialGradient(256, 250, 4, 256, 250, 128);
  sunGlow.addColorStop(0, 'rgba(255, 252, 232, 0.95)');
  sunGlow.addColorStop(0.22, 'rgba(255, 234, 175, 0.65)');
  sunGlow.addColorStop(0.55, 'rgba(255, 198, 125, 0.2)');
  sunGlow.addColorStop(1, 'rgba(255, 198, 125, 0)');
  ctx.fillStyle = sunGlow;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle wispy sunlit morning clouds
  const rand = seededRand(42);
  for (let i = 0; i < 16; i++) {
    const cx = rand() * 512;
    const cy = 95 + rand() * 115;
    const rx = 28 + rand() * 55;
    const ry = 6 + rand() * 12;
    const cg = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    cg.addColorStop(0, 'rgba(255, 248, 235, 0.48)');
    cg.addColorStop(1, 'rgba(255, 248, 235, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoadTextures(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [canvas, ctx] = makeCanvas(512, 512);
  const [bCanvas, bCtx] = makeCanvas(512, 512);
  const rand = seededRand(101);

  // Weathered charcoal asphalt base
  ctx.fillStyle = '#383a40';
  ctx.fillRect(0, 0, 512, 512);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 512, 512);

  // Subtle darker asphalt patch variations (real street patching)
  for (let i = 0; i < 10; i++) {
    const px = rand() * 440;
    const py = rand() * 440;
    const pw = 50 + rand() * 85;
    const ph = 40 + rand() * 90;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(32, 33, 38, 0.35)' : 'rgba(68, 70, 76, 0.25)';
    ctx.fillRect(px, py, pw, ph);
  }

  // Subtle worn tire track bands in all 3 lanes
  for (const laneCenter of [92, 256, 420]) {
    for (const wheelOff of [-22, 22]) {
      const x = laneCenter + wheelOff;
      const g = ctx.createLinearGradient(x - 14, 0, x + 14, 0);
      g.addColorStop(0, 'rgba(20, 20, 22, 0)');
      g.addColorStop(0.5, 'rgba(18, 19, 22, 0.28)');
      g.addColorStop(1, 'rgba(20, 20, 22, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 14, 0, 28, 512);
    }
  }

  // Fine stone aggregate grain & matching bump map
  for (let i = 0; i < 6500; i++) {
    const x = Math.floor(rand() * 512);
    const y = Math.floor(rand() * 512);
    const bright = rand() > 0.48;
    ctx.fillStyle = bright ? 'rgba(110, 108, 105, 0.32)' : 'rgba(22, 23, 26, 0.38)';
    ctx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = bright ? '#a8a8a8' : '#585858';
    bCtx.fillRect(x, y, 2, 2);
  }

  // Hairline tarmac cracks
  ctx.strokeStyle = 'rgba(18, 18, 20, 0.55)';
  ctx.lineWidth = 1.5;
  bCtx.strokeStyle = '#2a2a2a';
  bCtx.lineWidth = 2;
  for (let c = 0; c < 4; c++) {
    let cx = 60 + rand() * 390;
    let cy = rand() * 480;
    ctx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(cx, cy);
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (rand() - 0.5) * 32;
      cy += 10 + rand() * 22;
      ctx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    ctx.stroke();
    bCtx.stroke();
  }

  // Cast-iron manhole cover detail
  ctx.save();
  ctx.translate(166, 260);
  ctx.fillStyle = '#2c2928';
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#524b47';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Warm sand & terracotta dust accumulation along curbs
  const leftDust = ctx.createLinearGradient(0, 0, 74, 0);
  leftDust.addColorStop(0, 'rgba(196, 152, 102, 0.82)');
  leftDust.addColorStop(0.45, 'rgba(176, 134, 88, 0.3)');
  leftDust.addColorStop(1, 'rgba(176, 134, 88, 0)');
  ctx.fillStyle = leftDust;
  ctx.fillRect(0, 0, 74, 512);

  const rightDust = ctx.createLinearGradient(438, 0, 512, 0);
  rightDust.addColorStop(0, 'rgba(176, 134, 88, 0)');
  rightDust.addColorStop(0.55, 'rgba(176, 134, 88, 0.3)');
  rightDust.addColorStop(1, 'rgba(196, 152, 102, 0.82)');
  ctx.fillStyle = rightDust;
  ctx.fillRect(438, 0, 74, 512);

  // Weathered painted dashed lane dividers
  for (const x of [170, 340]) {
    for (let y = 14; y < 512; y += 84) {
      ctx.fillStyle = 'rgba(248, 232, 186, 0.68)';
      ctx.fillRect(x, y, 7, 44);
      // Slight wear scuffs over paint
      ctx.fillStyle = 'rgba(56, 58, 64, 0.3)';
      ctx.fillRect(x + 1, y + 12, 5, 6);
    }
  }

  const color = new THREE.CanvasTexture(canvas);
  color.colorSpace = THREE.SRGBColorSpace;
  color.wrapS = THREE.ClampToEdgeWrapping;
  color.wrapT = THREE.RepeatWrapping;
  color.anisotropy = 4;

  const bump = new THREE.CanvasTexture(bCanvas);
  bump.wrapS = THREE.ClampToEdgeWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  return { color, bump };
}

function createSidewalkTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seededRand(202);
  ctx.fillStyle = '#d4be9d';
  ctx.fillRect(0, 0, 256, 256);

  // Interlocking concrete paving slabs with subtle shade variation
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const shade = Math.floor((rand() - 0.5) * 20);
      ctx.fillStyle = `rgb(${210 + shade}, ${188 + shade}, ${155 + shade})`;
      ctx.fillRect(col * 32 + 1, row * 32 + 1, 30, 30);
    }
  }
  ctx.strokeStyle = 'rgba(120, 98, 72, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  return tex;
}

function createCurbTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 32);
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#eab308' : '#1f2937';
    ctx.fillRect(i * 32, 0, 32, 32);
  }
  // Subtle road dust fade at bottom
  const g = ctx.createLinearGradient(0, 0, 0, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.08)');
  g.addColorStop(1, 'rgba(130, 100, 68, 0.38)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 32);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(5, 1);
  return tex;
}

function createShutterTextures(): { color: THREE.CanvasTexture; bump: THREE.CanvasTexture } {
  const [canvas, ctx] = makeCanvas(256, 256);
  const [bCanvas, bCtx] = makeCanvas(256, 256);

  ctx.fillStyle = '#d1d5db';
  ctx.fillRect(0, 0, 256, 256);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, 256, 256);

  // Horizontal corrugated rolling shutter slats
  for (let y = 0; y < 256; y += 16) {
    const slat = ctx.createLinearGradient(0, y, 0, y + 16);
    slat.addColorStop(0, 'rgba(255,255,255,0.28)');
    slat.addColorStop(0.55, 'rgba(0,0,0,0.06)');
    slat.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = slat;
    ctx.fillRect(0, y, 256, 16);

    const bSlat = bCtx.createLinearGradient(0, y, 0, y + 16);
    bSlat.addColorStop(0, '#c8c8c8');
    bSlat.addColorStop(0.65, '#808080');
    bSlat.addColorStop(1, '#303030');
    bCtx.fillStyle = bSlat;
    bCtx.fillRect(0, y, 256, 16);
  }

  // Painted bottom stripe + lock handle
  ctx.fillStyle = 'rgba(234, 179, 8, 0.35)';
  ctx.fillRect(0, 214, 256, 22);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(108, 228, 40, 8);

  const color = new THREE.CanvasTexture(canvas);
  color.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(bCanvas);
  return { color, bump };
}

function createWallBumpTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seededRand(303);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4500; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = 112 + Math.floor(rand() * 34);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createWallTexture(baseHex: string, seed: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  const rand = seededRand(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Fine plaster grain & subtle horizontal trowel lines (no circular blotches)
  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(52,36,20,0.035)';
    ctx.fillRect(x, y, 3, 2);
  }
  for (let i = 0; i < 26; i++) {
    const y = rand() * 256;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(52,36,20,0.03)';
    ctx.fillRect(0, y, 256, 4 + rand() * 10);
  }

  // Soft sun-bleached upper band and damp weathered base near the sidewalk
  const baseWeather = ctx.createLinearGradient(0, 185, 0, 256);
  baseWeather.addColorStop(0, 'rgba(72, 52, 34, 0)');
  baseWeather.addColorStop(1, 'rgba(72, 52, 34, 0.22)');
  ctx.fillStyle = baseWeather;
  ctx.fillRect(0, 185, 256, 71);

  // Subtle soft rain streaks down from parapet
  for (let s = 0; s < 10; s++) {
    const sx = rand() * 256;
    const sh = 20 + rand() * 52;
    const sg = ctx.createLinearGradient(sx, 0, sx, sh);
    sg.addColorStop(0, 'rgba(58, 42, 28, 0.14)');
    sg.addColorStop(1, 'rgba(58, 42, 28, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(sx, 0, 2 + rand() * 5, sh);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createSignTexture(info: (typeof SIGN_DATA)[number]): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 168);
  // Warm signboard backing with slight bevel shadow
  ctx.fillStyle = info.bg;
  ctx.fillRect(0, 0, 512, 168);

  // Painted inner header accent bar at bottom
  ctx.fillStyle = info.border;
  ctx.fillRect(0, 130, 512, 38);

  ctx.strokeStyle = info.border;
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 500, 156);

  // Decorative corner dots
  ctx.fillStyle = info.accent;
  for (const [dx, dy] of [
    [24, 24],
    [488, 24],
  ]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Bold shop name
  ctx.fillStyle = info.fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 48px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(info.name, 256, 60);

  // Subtitle
  ctx.fillStyle = info.fg;
  ctx.font = '800 20px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(info.sub, 256, 102);

  // Crisp bottom strip info
  ctx.fillStyle = '#fffbeb';
  ctx.font = '800 18px "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(info.phone, 256, 149);

  // Subtle weathered diagonal sheen (never washes text)
  const sheen = ctx.createLinearGradient(0, 0, 512, 168);
  sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.08)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, 512, 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createAutoBackPlateTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 96);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 88);
  ctx.fillStyle = '#b91c1c';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 26px "Trebuchet MS", system-ui, sans-serif';
  ctx.fillText('HORN  OK  PLEASE', 128, 36);
  ctx.fillStyle = '#111827';
  ctx.font = '800 22px "Trebuchet MS", monospace';
  ctx.fillText('MH 04 • GD 2026', 128, 69);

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
  // Fabric hem shadow
  const hem = ctx.createLinearGradient(0, 44, 0, 64);
  hem.addColorStop(0, 'rgba(0,0,0,0)');
  hem.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = hem;
  ctx.fillRect(0, 44, 128, 20);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

function createShadowBlobTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
  grad.addColorStop(0, 'rgba(18, 12, 10, 0.58)');
  grad.addColorStop(0.55, 'rgba(18, 12, 10, 0.25)');
  grad.addColorStop(1, 'rgba(18, 12, 10, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

function createDustPuffTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(64, 64);
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255, 244, 224, 0.85)');
  grad.addColorStop(0.55, 'rgba(235, 210, 172, 0.4)');
  grad.addColorStop(1, 'rgba(235, 210, 172, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function createScooterPlateTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(192, 80);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(0, 0, 192, 80);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 186, 74);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(6, 6, 28, 68);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('IN', 20, 42);
  ctx.fillStyle = '#0f172a';
  ctx.font = '900 32px "Trebuchet MS", monospace';
  ctx.fillText('GD 07', 110, 42);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCourierBagTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 280);
  // Rich saffron-amber canvas delivery pack
  const grad = ctx.createLinearGradient(0, 0, 0, 280);
  grad.addColorStop(0, '#fb923c');
  grad.addColorStop(1, '#ea580c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 280);

  // Dark teal stitched top flap
  ctx.fillStyle = '#0f766e';
  ctx.fillRect(0, 0, 256, 66);
  ctx.strokeStyle = '#fef3c7';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(8, 56);
  ctx.lineTo(248, 56);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp emblem circle + "GD" badge
  ctx.fillStyle = '#fff8eb';
  ctx.strokeStyle = '#17192d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 134, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#17192d';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 34px "Trebuchet MS", sans-serif';
  ctx.fillText('GD', 128, 126);
  ctx.fillStyle = '#ea580c';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.fillText('EXPRESS', 128, 152);

  // Bright reflective chevron safety strip at bottom
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(14, 210, 228, 30);
  ctx.fillStyle = '#facc15';
  for (let x = -20; x < 260; x += 38) {
    ctx.beginPath();
    ctx.moveTo(x, 210);
    ctx.lineTo(x + 18, 210);
    ctx.lineTo(x + 4, 240);
    ctx.lineTo(x - 14, 240);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = '#17192d';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 272);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createZebraCrossingTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  ctx.clearRect(0, 0, 512, 128);
  const rand = seededRand(777);
  for (let x = 22; x < 490; x += 68) {
    ctx.fillStyle = 'rgba(248, 244, 232, 0.72)';
    ctx.fillRect(x, 12, 38, 104);
    // Scuffed tire wear streaks
    for (let s = 0; s < 14; s++) {
      ctx.clearRect(x + rand() * 34, 12 + rand() * 96, 6 + rand() * 8, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTextureLibrary(): TextureLibrary {
  const skyDome = createSkyDomeTexture();
  const { color: road, bump: roadBump } = createRoadTextures();
  const sidewalk = createSidewalkTexture();
  const curb = createCurbTexture();
  const { color: shutter, bump: shutterBump } = createShutterTextures();
  const wallBump = createWallBumpTexture();
  const walls = WALL_COLORS.map((hex, i) => createWallTexture(hex, 500 + i * 37));
  const signs = SIGN_DATA.map(createSignTexture);
  const autoBackPlate = createAutoBackPlateTexture();
  const scooterPlate = createScooterPlateTexture();
  const courierBag = createCourierBagTexture();
  const zebraCrossing = createZebraCrossingTexture();
  const shadowBlob = createShadowBlobTexture();
  const dustPuff = createDustPuffTexture();
  const stripeAwnings = [
    createStripeAwning('#dc2626', '#fef3c7'),
    createStripeAwning('#0d9488', '#fef9c3'),
    createStripeAwning('#ea580c', '#fff7ed'),
    createStripeAwning('#1d4ed8', '#eff6ff'),
  ];

  return {
    skyDome,
    road,
    roadBump,
    sidewalk,
    curb,
    shutter,
    shutterBump,
    wallBump,
    walls,
    signs,
    autoBackPlate,
    scooterPlate,
    courierBag,
    zebraCrossing,
    shadowBlob,
    dustPuff,
    stripeAwnings,
    dispose() {
      skyDome.dispose();
      road.dispose();
      roadBump.dispose();
      sidewalk.dispose();
      curb.dispose();
      shutter.dispose();
      shutterBump.dispose();
      wallBump.dispose();
      autoBackPlate.dispose();
      scooterPlate.dispose();
      courierBag.dispose();
      zebraCrossing.dispose();
      shadowBlob.dispose();
      dustPuff.dispose();
      walls.forEach((w) => w.dispose());
      signs.forEach((s) => s.dispose());
      stripeAwnings.forEach((a) => a.dispose());
    },
  };
}
