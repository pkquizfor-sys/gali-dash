import * as THREE from 'three';
import type { TextureLibrary } from './textures';

const WALL_PALETTE = ['#f9e1b8', '#f6c89f', '#b8e0d2', '#f7d6e0', '#d4e2f7', '#fde68a', '#e8d5c4'];
const TRIM_PALETTE = ['#c2410c', '#0f766e', '#1d4ed8', '#be185d', '#b45309'];
const SHUTTER_PALETTE = ['#334155', '#0f766e', '#1e40af', '#7c2d12', '#3f6212'];
const CLOTH_PALETTE = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#f472b6', '#fb923c', '#ffffff'];

export interface MarketKit {
  buildSegment: (index: number, segmentLength: number, roadWidth: number) => THREE.Group;
  createBlueDrum: () => THREE.Mesh;
}

export function createMarketKit(textures: TextureLibrary): MarketKit {
  const sharedDrumGeo = new THREE.CylinderGeometry(0.32, 0.3, 0.88, 10);
  const sharedDrumMat = new THREE.MeshLambertMaterial({ color: '#0284c7' });
  const sharedRimMat = new THREE.MeshLambertMaterial({ color: '#0369a1' });
  const poleGeo = new THREE.CylinderGeometry(0.06, 0.08, 6.2, 6);
  const poleMat = new THREE.MeshLambertMaterial({ color: '#475569' });
  const bulbGeo = new THREE.SphereGeometry(0.11, 6, 6);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fde047' });
  const marigoldGeo = new THREE.DodecahedronGeometry(0.16, 0);
  const marigoldMatA = new THREE.MeshLambertMaterial({ color: '#f97316' });
  const marigoldMatB = new THREE.MeshLambertMaterial({ color: '#facc15' });
  const ropeGeo = new THREE.BoxGeometry(1, 0.04, 0.04);
  const sidewalkGeo = new THREE.BoxGeometry(2.6, 0.24, 1);
  const sidewalkMat = new THREE.MeshLambertMaterial({ map: textures.sidewalk });
  const roadGeo = new THREE.PlaneGeometry(1, 1);
  const roadMat = new THREE.MeshLambertMaterial({ map: textures.road });

  const buildingGeos = [
    new THREE.BoxGeometry(4.2, 6.2, 5.4),
    new THREE.BoxGeometry(4.4, 7.8, 5.2),
    new THREE.BoxGeometry(4.0, 5.4, 5.6),
  ];

  const signGeo = new THREE.PlaneGeometry(3.8, 1.18);
  const shutterGeo = new THREE.BoxGeometry(0.16, 2.55, 3.6);
  const awningGeo = new THREE.BoxGeometry(1.65, 0.1, 3.8);
  const windowGeo = new THREE.BoxGeometry(0.14, 1.1, 1.0);
  const windowMat = new THREE.MeshLambertMaterial({ color: '#334155' });
  const balconyGeo = new THREE.BoxGeometry(0.85, 0.14, 3.0);
  const clothGeo = new THREE.BoxGeometry(0.75, 0.95, 0.05);

  function createBlueDrum(): THREE.Mesh {
    const drum = new THREE.Mesh(sharedDrumGeo, sharedDrumMat);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.03, 5, 10), sharedRimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.42;
    drum.add(rim);
    return drum;
  }

  function createShopBuilding(side: -1 | 1, variant: number, signIdx: number): THREE.Group {
    const group = new THREE.Group();
    const bGeo = buildingGeos[variant % buildingGeos.length];
    const height = (bGeo.parameters as { height: number }).height;
    const wallColor = WALL_PALETTE[(signIdx + (side === 1 ? 2 : 0)) % WALL_PALETTE.length];
    const trimColor = TRIM_PALETTE[(signIdx + 1) % TRIM_PALETTE.length];
    const shutterColor = SHUTTER_PALETTE[signIdx % SHUTTER_PALETTE.length];

    const body = new THREE.Mesh(bGeo, new THREE.MeshLambertMaterial({ color: wallColor }));
    body.position.y = height / 2;
    group.add(body);

    // Parapet roofline trim
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(4.5, 0.34, 5.7),
      new THREE.MeshLambertMaterial({ color: trimColor }),
    );
    trim.position.y = height + 0.12;
    group.add(trim);

    const innerFaceX = side * -2.1;

    // Ground-floor shutter opening
    const shutter = new THREE.Mesh(
      shutterGeo,
      new THREE.MeshLambertMaterial({ color: shutterColor }),
    );
    shutter.position.set(innerFaceX, 1.38, 0);
    group.add(shutter);

    // Striped shop awning
    const awning = new THREE.Mesh(
      awningGeo,
      new THREE.MeshLambertMaterial({
        map: textures.stripeAwnings[signIdx % textures.stripeAwnings.length],
      }),
    );
    awning.position.set(innerFaceX + side * -0.78, 2.75, 0);
    awning.rotation.z = side * 0.24;
    group.add(awning);

    // Romanized Hinglish shop sign
    const sign = new THREE.Mesh(
      signGeo,
      new THREE.MeshBasicMaterial({ map: textures.signs[signIdx % textures.signs.length] }),
    );
    sign.position.set(innerFaceX + side * -0.14, 3.65, 0);
    sign.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    group.add(sign);

    // Upper floor windows + balcony
    if (height > 6) {
      const balcony = new THREE.Mesh(
        balconyGeo,
        new THREE.MeshLambertMaterial({ color: '#f1f5f9' }),
      );
      balcony.position.set(innerFaceX + side * -0.35, 4.75, 0);
      group.add(balcony);

      for (const wz of [-1.05, 1.05]) {
        const win = new THREE.Mesh(windowGeo, windowMat);
        win.position.set(innerFaceX + side * -0.05, 5.75, wz);
        group.add(win);
      }
    }

    // Occasional blue water drum by the storefront curb
    if (signIdx % 2 === 0) {
      const drum = createBlueDrum();
      drum.position.set(innerFaceX + side * -0.95, 0.44, side * 1.9);
      group.add(drum);
    }

    return group;
  }

  function createOverheadLine(width: number, y: number, kind: 'bunting' | 'laundry', seed: number): THREE.Group {
    const group = new THREE.Group();
    const sag = kind === 'bunting' ? 0.42 : 0.28;
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) {
      const t = i / 10 - 0.5;
      pts.push(new THREE.Vector3(t * width, y - Math.cos(t * Math.PI) * sag, 0));
    }
    const curveGeo = new THREE.BufferGeometry().setFromPoints(pts);
    const ropeLine = new THREE.Line(curveGeo, new THREE.LineBasicMaterial({ color: '#78350f' }));
    group.add(ropeLine);

    if (kind === 'bunting') {
      const count = 11;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5;
        const garland = new THREE.Mesh(
          marigoldGeo,
          i % 2 === 0 ? marigoldMatA : marigoldMatB,
        );
        garland.position.set(t * (width - 1.2), y - Math.cos(t * Math.PI) * sag - 0.14, 0);
        group.add(garland);
      }
    } else {
      const count = 5;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5;
        const cloth = new THREE.Mesh(
          clothGeo,
          new THREE.MeshLambertMaterial({ color: CLOTH_PALETTE[(seed + i) % CLOTH_PALETTE.length] }),
        );
        cloth.position.set(t * (width - 2.2), y - Math.cos(t * Math.PI) * sag - 0.48, 0);
        cloth.rotation.z = Math.sin(seed + i * 1.7) * 0.08;
        group.add(cloth);
      }
    }
    return group;
  }

  function buildSegment(index: number, segmentLength: number, roadWidth: number): THREE.Group {
    const group = new THREE.Group();

    // Wide warm sandy ground skirt so no sky peeks between buildings
    const skirt = new THREE.Mesh(
      new THREE.PlaneGeometry(roadWidth + 28, segmentLength + 0.5),
      new THREE.MeshLambertMaterial({ color: '#e6c99e' }),
    );
    skirt.rotation.x = -Math.PI / 2;
    skirt.position.y = -0.04;
    group.add(skirt);

    // Road plane
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.scale.set(roadWidth, segmentLength, 1);
    group.add(road);

    // Sidewalks
    for (const side of [-1, 1] as const) {
      const sw = new THREE.Mesh(sidewalkGeo, sidewalkMat);
      sw.scale.z = segmentLength;
      sw.position.set(side * (roadWidth / 2 + 1.3), 0.12, 0);
      group.add(sw);
    }

    // Two rows of shops per segment on both left & right sides
    const zOffsets = [-segmentLength / 4, segmentLength / 4];
    zOffsets.forEach((zOff, slot) => {
      const baseSeed = index * 4 + slot * 2;
      const leftShop = createShopBuilding(-1, baseSeed, baseSeed);
      leftShop.position.set(-(roadWidth / 2 + 4.35), 0.15, zOff);
      group.add(leftShop);

      const rightShop = createShopBuilding(1, baseSeed + 1, baseSeed + 5);
      rightShop.position.set(roadWidth / 2 + 4.35, 0.15, zOff);
      group.add(rightShop);
    });

    // Warm streetlamp pole with horizontal arm connecting the bulb
    const poleSide = index % 2 === 0 ? -1 : 1;
    const poleX = poleSide * (roadWidth / 2 + 0.55);
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(poleX, 3.1, 0);
    group.add(pole);
    const arm = new THREE.Mesh(ropeGeo, poleMat);
    arm.scale.set(0.65, 1.8, 1.8);
    arm.position.set(poleX - poleSide * 0.28, 6.12, 0);
    group.add(arm);
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(poleX - poleSide * 0.55, 6.02, 0);
    group.add(bulb);

    // Overhead marigold garlands & pastel laundry for authentic gali depth
    const lineKind = index % 2 === 0 ? 'bunting' : 'laundry';
    const overhead = createOverheadLine(roadWidth + 4.4, 5.5 + (index % 2) * 0.65, lineKind, index * 3);
    overhead.position.z = -segmentLength * 0.15;
    group.add(overhead);

    return group;
  }

  return { buildSegment, createBlueDrum };
}
