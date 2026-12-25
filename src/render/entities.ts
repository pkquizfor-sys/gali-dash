import * as THREE from 'three';
import type { ObstacleKind } from '../core/types';
import type { TextureLibrary } from './textures';

function makeShadowBlob(textures: TextureLibrary, sx: number, sz: number): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: textures.shadowBlob,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.03;
  return mesh;
}

export interface ScooterRig {
  root: THREE.Group;
  body: THREE.Group;
  hornRing: THREE.Mesh;
  wheelFront: THREE.Mesh;
  wheelRear: THREE.Mesh;
}

export function createPlayerScooter(textures: TextureLibrary): ScooterRig {
  const root = new THREE.Group();
  root.add(makeShadowBlob(textures, 1.55, 2.75));

  const body = new THREE.Group();
  root.add(body);

  const paintMat = new THREE.MeshLambertMaterial({ color: '#0d9488' });
  const creamMat = new THREE.MeshLambertMaterial({ color: '#fef3c7' });
  const darkMat = new THREE.MeshLambertMaterial({ color: '#1e293b' });
  const tailMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
  const helmetMat = new THREE.MeshLambertMaterial({ color: '#f97316' });
  const jacketMat = new THREE.MeshLambertMaterial({ color: '#1e3a8a' });
  const packMat = new THREE.MeshLambertMaterial({ color: '#eab308' });

  // Wheels
  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 12);
  const wheelRear = new THREE.Mesh(wheelGeo, darkMat);
  wheelRear.rotation.z = Math.PI / 2;
  wheelRear.position.set(0, 0.28, 0.65);
  body.add(wheelRear);

  const wheelFront = new THREE.Mesh(wheelGeo, darkMat);
  wheelFront.rotation.z = Math.PI / 2;
  wheelFront.position.set(0, 0.28, -0.78);
  body.add(wheelFront);

  // Rear curved chassis + floorboard
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.56, 1.0), paintMat);
  rearBody.position.set(0, 0.62, 0.45);
  body.add(rearBody);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.9), creamMat);
  floor.position.set(0, 0.36, -0.18);
  body.add(floor);

  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.88, 0.28), paintMat);
  frontShield.position.set(0, 0.78, -0.62);
  frontShield.rotation.x = 0.18;
  body.add(frontShield);

  // Tail light & license plate
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.08), tailMat);
  tail.position.set(0, 0.74, 0.97);
  body.add(tail);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.05), creamMat);
  plate.position.set(0, 0.48, 0.97);
  body.add(plate);

  // Seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.88), darkMat);
  seat.position.set(0, 0.94, 0.28);
  body.add(seat);

  // Handlebars + mirrors
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.1, 0.12), darkMat);
  bar.position.set(0, 1.24, -0.58);
  body.add(bar);

  for (const side of [-1, 1] as const) {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.04), creamMat);
    mirror.position.set(side * 0.42, 1.42, -0.56);
    body.add(mirror);
  }

  // Stylized rider torso + saffron helmet + yellow courier bag
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.66, 0.36), jacketMat);
  torso.position.set(0, 1.32, 0.14);
  torso.rotation.x = 0.22;
  body.add(torso);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.28), packMat);
  pack.position.set(0, 1.34, 0.42);
  pack.rotation.x = 0.16;
  body.add(pack);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), helmetMat);
  head.position.set(0, 1.84, 0.04);
  body.add(head);

  // Expanding horn soundwave ring
  const hornRing = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.72, 24),
    new THREE.MeshBasicMaterial({
      color: '#fde047',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  hornRing.position.set(0, 1.0, -1.1);
  root.add(hornRing);

  return { root, body, hornRing, wheelFront, wheelRear };
}

function createPersonMesh(shirtColor: string, pantsColor: string): THREE.Group {
  const g = new THREE.Group();
  const legMat = new THREE.MeshLambertMaterial({ color: pantsColor });
  const shirtMat = new THREE.MeshLambertMaterial({ color: shirtColor });
  const skinMat = new THREE.MeshLambertMaterial({ color: '#c68642' });
  const hairMat = new THREE.MeshLambertMaterial({ color: '#1f2937' });

  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.78, 0.24), legMat);
  legs.position.y = 0.39;
  g.add(legs);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.28), shirtMat);
  torso.position.y = 1.06;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), skinMat);
  head.position.y = 1.56;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.32), hairMat);
  hair.position.y = 1.71;
  g.add(hair);

  return g;
}

function createDogMesh(color: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshLambertMaterial({ color });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.85), mat);
  body.position.y = 0.28;
  g.add(body);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.34), mat);
  head.position.set(0, 0.44, -0.45);
  g.add(head);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), mat);
  tail.position.set(0, 0.48, 0.44);
  tail.rotation.x = 0.45;
  g.add(tail);
  return g;
}

export interface ObstacleMeshBundle {
  root: THREE.Group;
  partLeft?: THREE.Group;
  partRight?: THREE.Group;
  hornMarker?: THREE.Mesh;
}

export function createObstacleMesh(kind: ObstacleKind, textures: TextureLibrary): ObstacleMeshBundle {
  const root = new THREE.Group();

  if (kind === 'auto') {
    root.add(makeShadowBlob(textures, 2.0, 3.1));
    const greenMat = new THREE.MeshLambertMaterial({ color: '#15803d' });
    const yellowMat = new THREE.MeshLambertMaterial({ color: '#facc15' });
    const darkMat = new THREE.MeshLambertMaterial({ color: '#111827' });

    const base = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.72, 2.5), greenMat);
    base.position.y = 0.54;
    root.add(base);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.92, 2.1), yellowMat);
    roof.position.set(0, 1.32, 0.14);
    root.add(roof);

    const windshield = new THREE.Mesh(
      new THREE.BoxGeometry(1.32, 0.52, 0.08),
      new THREE.MeshLambertMaterial({ color: '#bae6fd' }),
    );
    windshield.position.set(0, 1.32, -0.92);
    root.add(windshield);

    for (const [wx, wz] of [
      [-0.68, 0.8],
      [0.68, 0.8],
      [0, -0.96],
    ] as const) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.18, 10), darkMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.26, wz);
      root.add(w);
    }
    return { root };
  }

  if (kind === 'chai_cart' || kind === 'fruit_stall' || kind === 'corner_vendor') {
    root.add(makeShadowBlob(textures, 2.0, 2.2));
    const woodMat = new THREE.MeshLambertMaterial({ color: '#92400e' });
    const topColor =
      kind === 'chai_cart' ? '#f97316' : kind === 'fruit_stall' ? '#22c55e' : '#e11d48';

    const table = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.92, 1.48), woodMat);
    table.position.y = 0.68;
    root.add(table);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.12, 10);
    const wheelMat = new THREE.MeshLambertMaterial({ color: '#334155' });
    for (const sx of [-0.9, 0.9]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, 0.32, 0);
      root.add(wheel);
    }

    // Colorful canopy
    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.9, 0.14, 1.7),
      new THREE.MeshLambertMaterial({ color: topColor }),
    );
    canopy.position.y = 2.15;
    root.add(canopy);

    for (const [px, pz] of [
      [-0.78, -0.62],
      [0.78, -0.62],
      [-0.78, 0.62],
      [0.78, 0.62],
    ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.08), woodMat);
      post.position.set(px, 1.56, pz);
      root.add(post);
    }

    // Top props (kettle or fruits)
    if (kind === 'chai_cart') {
      const kettle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.24, 0.28, 0.36, 10),
        new THREE.MeshLambertMaterial({ color: '#cbd5e1' }),
      );
      kettle.position.set(0, 1.32, 0);
      root.add(kettle);
    } else {
      const colors = ['#facc15', '#ef4444', '#fb923c'];
      for (let i = 0; i < 3; i++) {
        const pile = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.24, 0),
          new THREE.MeshLambertMaterial({ color: colors[i] }),
        );
        pile.position.set((i - 1) * 0.45, 1.28, 0);
        root.add(pile);
      }
    }
    return { root };
  }

  if (kind === 'drums') {
    root.add(makeShadowBlob(textures, 1.8, 1.6));
    const blueMat = new THREE.MeshLambertMaterial({ color: '#0284c7' });
    const orangeMat = new THREE.MeshLambertMaterial({ color: '#ea580c' });
    for (let i = 0; i < 3; i++) {
      const d = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.34, 0.96, 10),
        i === 1 ? orangeMat : blueMat,
      );
      d.position.set((i - 1) * 0.56, 0.48, i === 1 ? -0.35 : 0.2);
      root.add(d);
    }
    return { root };
  }

  if (kind === 'bicycle') {
    root.add(makeShadowBlob(textures, 1.2, 2.0));
    const rider = createPersonMesh('#e2e8f0', '#1e3a8a');
    rider.position.set(0, 0.25, 0);
    root.add(rider);
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.08, 10);
    const wheelMat = new THREE.MeshLambertMaterial({ color: '#0f172a' });
    for (const wz of [-0.55, 0.55]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(0, 0.38, wz);
      root.add(w);
    }
    const milkCan = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.2, 0.56, 8),
      new THREE.MeshLambertMaterial({ color: '#94a3b8' }),
    );
    milkCan.position.set(0.38, 0.72, 0.4);
    root.add(milkCan);
    return { root };
  }

  // Full-width HORN events split cleanly into partLeft & partRight groups so honking parts the crowd!
  const partLeft = new THREE.Group();
  const partRight = new THREE.Group();
  root.add(partLeft, partRight);

  if (kind === 'horn_dogs') {
    partLeft.add(createDogMesh('#c28840'));
    partLeft.position.set(-1.35, 0, 0);
    partRight.add(createDogMesh('#785537'));
    partRight.position.set(1.35, 0, 0);
    const midDog = createDogMesh('#f5e6d3');
    midDog.rotation.y = Math.PI / 2;
    partLeft.add(midDog);
    midDog.position.set(1.25, 0, -0.35);
  } else if (kind === 'horn_procession') {
    const cartMat = new THREE.MeshLambertMaterial({ color: '#a16207' });
    const leftCart = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.4), cartMat);
    leftCart.position.set(-1.8, 0.65, 0);
    partLeft.add(leftCart);
    const p1 = createPersonMesh('#ec4899', '#334155');
    p1.position.set(-0.7, 0, 0.3);
    partLeft.add(p1);

    const rightCart = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.1, 1.4), cartMat);
    rightCart.position.set(1.8, 0.65, 0);
    partRight.add(rightCart);
    const p2 = createPersonMesh('#facc15', '#1e40af');
    p2.position.set(0.7, 0, -0.3);
    partRight.add(p2);
  } else {
    // Market crowd spanning all 3 lanes
    const shirtColors = ['#f97316', '#10b981', '#ec4899', '#3b82f6', '#eab308', '#a855f7'];
    [-2.7, -1.65, -0.55].forEach((x, idx) => {
      const p = createPersonMesh(shirtColors[idx], '#1f2937');
      p.position.set(x, 0, (idx % 2) * 0.45);
      partLeft.add(p);
    });
    [0.55, 1.65, 2.7].forEach((x, idx) => {
      const p = createPersonMesh(shirtColors[idx + 3], '#334155');
      p.position.set(x, 0, ((idx + 1) % 2) * 0.45);
      partRight.add(p);
    });
  }

  // Pulsing amber beacon hovering above HORN events for instant readability
  const hornMarker = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.45, 0),
    new THREE.MeshBasicMaterial({ color: '#facc15' }),
  );
  hornMarker.position.set(0, 2.95, 0);
  root.add(hornMarker);

  return { root, partLeft, partRight, hornMarker };
}
