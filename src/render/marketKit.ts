import * as THREE from 'three';
import type { TextureLibrary } from './textures';

const TRIM_PALETTE = ['#b45309', '#0f766e', '#1e40af', '#9d174d', '#7c2d12'];
const SHUTTER_TINTS = ['#64748b', '#0f766e', '#1e40af', '#92400e', '#3f6212'];
const CLOTH_PALETTE = ['#ef4444', '#facc15', '#38bdf8', '#22c55e', '#f472b6', '#fb923c', '#f8fafc'];

export interface MarketSegmentHandle {
  group: THREE.Group;
  swayLines: THREE.Group[];
}

export interface MarketKit {
  buildSegment: (index: number, segmentLength: number, roadWidth: number) => MarketSegmentHandle;
  createBlueDrum: () => THREE.Mesh;
}

export function createMarketKit(textures: TextureLibrary): MarketKit {
  const sharedDrumGeo = new THREE.CylinderGeometry(0.32, 0.3, 0.88, 12);
  const sharedDrumMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.42, metalness: 0.08 });
  const sharedRimMat = new THREE.MeshStandardMaterial({ color: '#0369a1', roughness: 0.45 });
  const tankGeo = new THREE.CylinderGeometry(0.7, 0.7, 1.05, 14);
  const tankMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.55 });
  const dishGeo = new THREE.CylinderGeometry(0.45, 0.08, 0.14, 12);
  const dishMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4, metalness: 0.25 });
  const acGeo = new THREE.BoxGeometry(0.42, 0.58, 0.86);
  const acMat = new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.65 });
  const grilleMat = new THREE.MeshBasicMaterial({ color: '#1f2937' });
  const railMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.55, metalness: 0.4 });
  const potGeo = new THREE.CylinderGeometry(0.18, 0.12, 0.26, 8);
  const potMat = new THREE.MeshStandardMaterial({ color: '#b45309', roughness: 0.85 });
  const leafGeo = new THREE.DodecahedronGeometry(0.28, 0);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.9 });
  const poleGeo = new THREE.CylinderGeometry(0.065, 0.095, 6.4, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6, metalness: 0.4 });
  const lampHoodGeo = new THREE.BoxGeometry(0.46, 0.14, 0.24);
  const bulbGeo = new THREE.SphereGeometry(0.11, 8, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fef08a' });
  const marigoldGeo = new THREE.DodecahedronGeometry(0.14, 0);
  const marigoldMatA = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.85 });
  const marigoldMatB = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.85 });
  const wireMat = new THREE.LineBasicMaterial({ color: '#1e293b', transparent: true, opacity: 0.72 });
  const ropeMat = new THREE.LineBasicMaterial({ color: '#78350f' });

  const roadGeo = new THREE.PlaneGeometry(1, 1);
  const roadMat = new THREE.MeshStandardMaterial({
    map: textures.road,
    bumpMap: textures.roadBump,
    bumpScale: 0.035,
    roughness: 0.88,
    metalness: 0.04,
  });

  const sidewalkGeo = new THREE.BoxGeometry(2.6, 0.24, 1);
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalk,
    roughness: 0.92,
  });
  const curbGeo = new THREE.BoxGeometry(0.24, 0.26, 1);
  const curbMat = new THREE.MeshStandardMaterial({
    map: textures.curb,
    roughness: 0.78,
  });

  const wallMaterials = textures.walls.map(
    (map) =>
      new THREE.MeshStandardMaterial({
        map,
        bumpMap: textures.wallBump,
        bumpScale: 0.04,
        roughness: 0.88,
      }),
  );

  const buildingGeos = [
    new THREE.BoxGeometry(4.4, 6.4, 5.3),
    new THREE.BoxGeometry(4.6, 8.2, 5.1),
    new THREE.BoxGeometry(4.2, 5.6, 5.5),
  ];

  const signFrameGeo = new THREE.BoxGeometry(0.14, 1.38, 4.05);
  const signFaceGeo = new THREE.PlaneGeometry(3.85, 1.24);
  const shutterGeo = new THREE.BoxGeometry(0.16, 2.58, 3.65);
  const windowFrameGeo = new THREE.BoxGeometry(0.14, 1.2, 1.08);
  const windowGlassMat = new THREE.MeshStandardMaterial({
    color: '#1e293b',
    roughness: 0.22,
    metalness: 0.65,
  });
  const awningGeo = new THREE.BoxGeometry(1.72, 0.09, 3.85);
  const balconySlabGeo = new THREE.BoxGeometry(0.95, 0.14, 3.2);
  const chajjaGeo = new THREE.BoxGeometry(0.65, 0.12, 1.5);
  const clothGeo = new THREE.BoxGeometry(0.72, 0.92, 0.04);

  function createBlueDrum(): THREE.Mesh {
    const drum = new THREE.Mesh(sharedDrumGeo, sharedDrumMat);
    drum.castShadow = true;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.032, 6, 12), sharedRimMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.42;
    drum.add(rim);
    return drum;
  }

  function createShopBuilding(side: -1 | 1, variant: number, signIdx: number): THREE.Group {
    const group = new THREE.Group();
    const bGeo = buildingGeos[variant % buildingGeos.length];
    const height = (bGeo.parameters as { height: number }).height;
    const width = (bGeo.parameters as { width: number }).width;
    const wallMat = wallMaterials[(signIdx + (side === 1 ? 3 : 0)) % wallMaterials.length];
    const trimColor = TRIM_PALETTE[(signIdx + 1) % TRIM_PALETTE.length];

    const body = new THREE.Mesh(bGeo, wallMat);
    body.position.y = height / 2;
    body.receiveShadow = true;
    group.add(body);

    // Parapet wall + coping trim
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.28, 0.46, 5.6),
      new THREE.MeshStandardMaterial({ color: trimColor, roughness: 0.8 }),
    );
    parapet.position.y = height + 0.18;
    group.add(parapet);

    const innerFaceX = side * -(width / 2);

    // Ground-floor corrugated rolling shutter with side pillars
    const shutterMat = new THREE.MeshStandardMaterial({
      map: textures.shutter,
      bumpMap: textures.shutterBump,
      bumpScale: 0.05,
      color: SHUTTER_TINTS[signIdx % SHUTTER_TINTS.length],
      roughness: 0.52,
      metalness: 0.35,
    });
    const shutter = new THREE.Mesh(shutterGeo, shutterMat);
    shutter.position.set(innerFaceX - side * 0.02, 1.38, 0);
    group.add(shutter);

    // Concrete plinth step in front of shop
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.18, 4.1),
      new THREE.MeshStandardMaterial({ color: '#9ca3af', roughness: 0.9 }),
    );
    step.position.set(innerFaceX - side * 0.34, 0.09, 0);
    group.add(step);

    // Striped fabric awning supported by thin iron rods
    const awning = new THREE.Mesh(
      awningGeo,
      new THREE.MeshStandardMaterial({
        map: textures.stripeAwnings[signIdx % textures.stripeAwnings.length],
        roughness: 0.85,
      }),
    );
    awning.position.set(innerFaceX - side * 0.82, 2.74, 0);
    awning.rotation.z = side * 0.26;
    awning.castShadow = true;
    group.add(awning);

    // Framed storefront signboard
    const signFrame = new THREE.Mesh(
      signFrameGeo,
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6 }),
    );
    signFrame.position.set(innerFaceX - side * 0.1, 3.68, 0);
    group.add(signFrame);

    const sign = new THREE.Mesh(
      signFaceGeo,
      new THREE.MeshBasicMaterial({ map: textures.signs[signIdx % textures.signs.length] }),
    );
    sign.position.set(innerFaceX - side * 0.18, 3.68, 0);
    sign.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    group.add(sign);

    // Upper floor windows, chajjas (sunshades), iron balcony & AC unit
    if (height >= 6.2) {
      const balcony = new THREE.Mesh(
        balconySlabGeo,
        new THREE.MeshStandardMaterial({ color: '#d6d3d1', roughness: 0.9 }),
      );
      balcony.position.set(innerFaceX - side * 0.44, 4.78, 0);
      group.add(balcony);

      // Top rail + vertical balusters
      const railBar = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 3.2), railMat);
      railBar.position.set(innerFaceX - side * 0.86, 5.56, 0);
      group.add(railBar);
      for (const rz of [-1.5, -0.75, 0, 0.75, 1.5]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.78, 0.05), railMat);
        post.position.set(innerFaceX - side * 0.86, 5.18, rz);
        group.add(post);
      }

      // Potted green plant on balcony edge
      if (signIdx % 2 === 1) {
        const pot = new THREE.Mesh(potGeo, potMat);
        pot.position.set(innerFaceX - side * 0.64, 4.98, 1.05);
        group.add(pot);
        const foliage = new THREE.Mesh(leafGeo, leafMat);
        foliage.position.set(innerFaceX - side * 0.64, 5.3, 1.05);
        group.add(foliage);
      }

      for (const wz of [-1.05, 1.05]) {
        const win = new THREE.Mesh(windowFrameGeo, windowGlassMat);
        win.position.set(innerFaceX - side * 0.04, 5.82, wz);
        group.add(win);

        // Concrete sunshade chajja over each window
        const chajja = new THREE.Mesh(
          chajjaGeo,
          new THREE.MeshStandardMaterial({ color: '#e7e5e4', roughness: 0.9 }),
        );
        chajja.position.set(innerFaceX - side * 0.28, 6.46, wz);
        group.add(chajja);
      }

      // Outdoor AC condenser box bolted beside balcony
      if (signIdx % 3 === 0) {
        const ac = new THREE.Mesh(acGeo, acMat);
        ac.position.set(innerFaceX - side * 0.22, 5.2, -1.95);
        group.add(ac);
        const fan = new THREE.Mesh(new THREE.CircleGeometry(0.18, 10), grilleMat);
        fan.position.set(innerFaceX - side * 0.44, 5.2, -1.95);
        fan.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
        group.add(fan);
      }
    }

    // Iconic rooftop black Sintex water tank or dish antenna
    if (signIdx % 3 === 1) {
      const tank = new THREE.Mesh(tankGeo, tankMat);
      tank.position.set(side * 0.6, height + 0.85, -1.0);
      group.add(tank);
    } else if (signIdx % 3 === 2) {
      const dish = new THREE.Mesh(dishGeo, dishMat);
      dish.position.set(side * 0.4, height + 0.78, 1.1);
      dish.rotation.set(0.6, side * 0.4, 0.35);
      group.add(dish);
    }

    // Street-level blue water drums near curb
    if (signIdx % 2 === 0) {
      const drum = createBlueDrum();
      drum.position.set(innerFaceX - side * 1.12, 0.44, side * 1.9);
      group.add(drum);
    }

    return group;
  }

  function createSagCurve(width: number, y: number, sag: number, zOff = 0): THREE.BufferGeometry {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 12; i++) {
      const t = i / 12 - 0.5;
      pts.push(new THREE.Vector3(t * width, y - Math.cos(t * Math.PI) * sag, zOff));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }

  function createOverheadLine(width: number, y: number, kind: 'bunting' | 'laundry', seed: number): THREE.Group {
    const group = new THREE.Group();
    const sag = kind === 'bunting' ? 0.45 : 0.32;
    group.add(new THREE.Line(createSagCurve(width, y, sag), ropeMat));

    if (kind === 'bunting') {
      const count = 13;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5;
        const garland = new THREE.Mesh(
          marigoldGeo,
          i % 2 === 0 ? marigoldMatA : marigoldMatB,
        );
        garland.position.set(t * (width - 1.1), y - Math.cos(t * Math.PI) * sag - 0.14, 0);
        group.add(garland);
      }
    } else {
      const count = 6;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1) - 0.5;
        const cloth = new THREE.Mesh(
          clothGeo,
          new THREE.MeshStandardMaterial({
            color: CLOTH_PALETTE[(seed + i) % CLOTH_PALETTE.length],
            roughness: 0.92,
          }),
        );
        cloth.position.set(t * (width - 2.0), y - Math.cos(t * Math.PI) * sag - 0.48, 0);
        cloth.rotation.z = Math.sin(seed + i * 1.7) * 0.08;
        group.add(cloth);
      }
    }
    return group;
  }

  function buildSegment(index: number, segmentLength: number, roadWidth: number): MarketSegmentHandle {
    const group = new THREE.Group();
    const swayLines: THREE.Group[] = [];

    // Continuous sandy terrain apron under buildings
    const skirt = new THREE.Mesh(
      new THREE.PlaneGeometry(roadWidth + 32, segmentLength + 0.6),
      new THREE.MeshStandardMaterial({ color: '#d8b78b', roughness: 1 }),
    );
    skirt.rotation.x = -Math.PI / 2;
    skirt.position.y = -0.04;
    skirt.receiveShadow = true;
    group.add(skirt);

    // Asphalt road with bump grain & tire tracks
    const road = new THREE.Mesh(roadGeo, roadMat);
    road.rotation.x = -Math.PI / 2;
    road.scale.set(roadWidth, segmentLength, 1);
    road.receiveShadow = true;
    group.add(road);

    // Occasional faded zebra crossing for extra Indian bazaar realism & speed cues
    if (index % 3 === 1) {
      const zebra = new THREE.Mesh(
        new THREE.PlaneGeometry(roadWidth - 0.6, 2.5),
        new THREE.MeshBasicMaterial({
          map: textures.zebraCrossing,
          transparent: true,
          depthWrite: false,
        }),
      );
      zebra.rotation.x = -Math.PI / 2;
      zebra.position.set(0, 0.015, 2.5);
      group.add(zebra);
    }

    // Sidewalks + iconic yellow/black painted curb blocks
    for (const side of [-1, 1] as const) {
      const sw = new THREE.Mesh(sidewalkGeo, sidewalkMat);
      sw.scale.z = segmentLength;
      sw.position.set(side * (roadWidth / 2 + 1.38), 0.12, 0);
      sw.receiveShadow = true;
      group.add(sw);

      const curb = new THREE.Mesh(curbGeo, curbMat);
      curb.scale.z = segmentLength;
      curb.position.set(side * (roadWidth / 2 + 0.08), 0.13, 0);
      curb.receiveShadow = true;
      group.add(curb);
    }

    // Two dense storefront rows on both sides
    const zOffsets = [-segmentLength / 4, segmentLength / 4];
    zOffsets.forEach((zOff, slot) => {
      const baseSeed = index * 4 + slot * 2;
      const leftShop = createShopBuilding(-1, baseSeed, baseSeed);
      leftShop.position.set(-(roadWidth / 2 + 4.48), 0.16, zOff);
      group.add(leftShop);

      const rightShop = createShopBuilding(1, baseSeed + 1, baseSeed + 5);
      rightShop.position.set(roadWidth / 2 + 4.48, 0.16, zOff);
      group.add(rightShop);
    });

    // Streetlamp pole with goose-neck arm, lamp hood, and warm glowing bulb
    const poleSide = index % 2 === 0 ? -1 : 1;
    const poleX = poleSide * (roadWidth / 2 + 0.55);
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(poleX, 3.2, 0);
    pole.castShadow = true;
    group.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.08), poleMat);
    arm.position.set(poleX - poleSide * 0.44, 6.26, 0);
    arm.rotation.z = poleSide * 0.16;
    group.add(arm);

    const hood = new THREE.Mesh(lampHoodGeo, poleMat);
    hood.position.set(poleX - poleSide * 0.9, 6.22, 0);
    group.add(hood);

    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(poleX - poleSide * 0.9, 6.1, 0);
    group.add(bulb);

    // Tangled overhead black power cables for unmistakable street realism
    for (let w = 0; w < 2; w++) {
      const wire = new THREE.Line(
        createSagCurve(roadWidth + 5.2, 6.05 + w * 0.35, 0.55 + w * 0.2, -segmentLength * 0.32 + w * 1.1),
        wireMat,
      );
      group.add(wire);
    }

    // Gentle-swaying marigold garland or laundry line
    const lineKind = index % 2 === 0 ? 'bunting' : 'laundry';
    const overhead = createOverheadLine(roadWidth + 4.5, 5.45 + (index % 2) * 0.55, lineKind, index * 3);
    overhead.position.z = -segmentLength * 0.12;
    group.add(overhead);
    swayLines.push(overhead);

    return { group, swayLines };
  }

  return { buildSegment, createBlueDrum };
}
