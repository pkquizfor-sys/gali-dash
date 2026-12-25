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
  mesh.position.y = 0.025;
  return mesh;
}

export interface ScooterRig {
  root: THREE.Group;
  body: THREE.Group;
  riderTorso: THREE.Group;
  hornRing: THREE.Mesh;
  hornRingOuter: THREE.Mesh;
  wheelFront: THREE.Mesh;
  wheelRear: THREE.Mesh;
}

export function createPlayerScooter(textures: TextureLibrary): ScooterRig {
  const root = new THREE.Group();
  root.add(makeShadowBlob(textures, 1.65, 2.85));

  const body = new THREE.Group();
  root.add(body);

  const paintMat = new THREE.MeshStandardMaterial({ color: '#0d9488', roughness: 0.32, metalness: 0.25 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#fef3c7', roughness: 0.55 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.78 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.18, metalness: 0.85 });
  const tailMat = new THREE.MeshBasicMaterial({ color: '#ef4444' });
  const helmetMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.25, metalness: 0.12 });
  const visorMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.1, metalness: 0.8 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.72 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#c68642', roughness: 0.8 });
  const packMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.6 });
  const reflectMat = new THREE.MeshBasicMaterial({ color: '#f8fafc' });

  // Sculpted tires with silver hubs
  const tireGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.17, 16);
  const hubGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.19, 10);
  const wheelRear = new THREE.Mesh(tireGeo, darkMat);
  wheelRear.rotation.z = Math.PI / 2;
  wheelRear.position.set(0, 0.28, 0.66);
  wheelRear.castShadow = true;
  wheelRear.add(new THREE.Mesh(hubGeo, chromeMat));
  body.add(wheelRear);

  const wheelFront = new THREE.Mesh(tireGeo, darkMat);
  wheelFront.rotation.z = Math.PI / 2;
  wheelFront.position.set(0, 0.28, -0.78);
  wheelFront.castShadow = true;
  wheelFront.add(new THREE.Mesh(hubGeo, chromeMat));
  body.add(wheelFront);

  // Curved rear fender panels + floorboard + rounded front apron
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.52, 0.96), paintMat);
  rearBody.position.set(0, 0.62, 0.44);
  rearBody.castShadow = true;
  body.add(rearBody);

  // Rounded side cowls
  for (const side of [-1, 1] as const) {
    const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.88, 12), paintMat);
    cowl.rotation.x = Math.PI / 2;
    cowl.position.set(side * 0.28, 0.6, 0.46);
    body.add(cowl);
  }

  // Metallic exhaust muffler
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.65, 10), chromeMat);
  exhaust.rotation.x = Math.PI / 2 + 0.12;
  exhaust.position.set(0.42, 0.36, 0.58);
  body.add(exhaust);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.11, 0.88), creamMat);
  floor.position.set(0, 0.36, -0.18);
  body.add(floor);

  const frontApron = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.88, 12), paintMat);
  frontApron.position.set(0, 0.78, -0.6);
  frontApron.rotation.x = 0.2;
  frontApron.castShadow = true;
  body.add(frontApron);

  // Subtle warm headlight pool projected ahead on the asphalt
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 4.4),
    new THREE.MeshBasicMaterial({
      map: textures.dustPuff,
      color: '#fef3c7',
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
  );
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0.04, -3.1);
  body.add(beam);

  // Rear mudguard, tail light, turn blinkers & license plate
  const mudguard = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.12), darkMat);
  mudguard.position.set(0, 0.34, 0.96);
  mudguard.rotation.x = -0.25;
  body.add(mudguard);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.08), tailMat);
  tail.position.set(0, 0.74, 0.95);
  body.add(tail);

  for (const side of [-1, 1] as const) {
    const blinker = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.08, 0.08),
      new THREE.MeshBasicMaterial({ color: '#f59e0b' }),
    );
    blinker.position.set(side * 0.25, 0.74, 0.95);
    body.add(blinker);
  }

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.04), creamMat);
  plate.position.set(0, 0.5, 0.96);
  body.add(plate);

  // Padded seat
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.9), darkMat);
  seat.position.set(0, 0.94, 0.28);
  body.add(seat);

  // Handlebar shroud, grips, and stalk chrome mirrors
  const bar = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.11, 0.14), darkMat);
  bar.position.set(0, 1.24, -0.58);
  body.add(bar);

  for (const side of [-1, 1] as const) {
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.28, 6), chromeMat);
    stalk.position.set(side * 0.38, 1.38, -0.56);
    stalk.rotation.z = side * -0.25;
    body.add(stalk);
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.04), chromeMat);
    mirror.position.set(side * 0.44, 1.5, -0.56);
    body.add(mirror);
  }

  // Expressive Rider with legs, arms reaching handlebars, visor helmet & reflective courier pack
  for (const side of [-1, 1] as const) {
    const leg = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.56, 0.2),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 }),
    );
    leg.position.set(side * 0.26, 0.68, 0.08);
    leg.rotation.x = 0.28;
    body.add(leg);
  }

  const riderTorso = new THREE.Group();
  riderTorso.position.set(0, 1.0, 0.18);
  body.add(riderTorso);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.64, 0.34), jacketMat);
  torso.position.set(0, 0.34, 0);
  torso.rotation.x = 0.26;
  torso.castShadow = true;
  riderTorso.add(torso);

  // Arms angled naturally to grips
  for (const side of [-1, 1] as const) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.13, 0.68), jacketMat);
    arm.position.set(side * 0.33, 0.38, -0.36);
    arm.rotation.y = side * -0.14;
    arm.rotation.x = 0.24;
    riderTorso.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), skinMat);
    hand.position.set(side * 0.4, 0.28, -0.68);
    riderTorso.add(hand);
  }

  // Courier backpack with reflective safety strips
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.52, 0.28), packMat);
  pack.position.set(0, 0.36, 0.3);
  pack.rotation.x = 0.18;
  pack.castShadow = true;
  riderTorso.add(pack);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.02), reflectMat);
  strip.position.set(0, 0.24, 0.45);
  strip.rotation.x = 0.18;
  riderTorso.add(strip);

  // Sculpted helmet + dark visor
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), helmetMat);
  head.position.set(0, 0.84, -0.06);
  head.castShadow = true;
  riderTorso.add(head);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.13, 0.14), visorMat);
  visor.position.set(0, 0.84, -0.24);
  riderTorso.add(visor);

  // Dual expanding horn shockwave rings
  const hornRing = new THREE.Mesh(
    new THREE.RingGeometry(0.48, 0.7, 28),
    new THREE.MeshBasicMaterial({
      color: '#fde047',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  hornRing.position.set(0, 1.0, -1.2);
  root.add(hornRing);

  const hornRingOuter = new THREE.Mesh(
    new THREE.RingGeometry(0.65, 0.78, 28),
    new THREE.MeshBasicMaterial({
      color: '#fb923c',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  hornRingOuter.position.set(0, 1.0, -1.45);
  root.add(hornRingOuter);

  return { root, body, riderTorso, hornRing, hornRingOuter, wheelFront, wheelRear };
}

function createPersonMesh(shirtColor: string, pantsColor: string, skinTone = '#c68642'): THREE.Group {
  const g = new THREE.Group();
  const legMat = new THREE.MeshStandardMaterial({ color: pantsColor, roughness: 0.85 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.8 });
  const skinMat = new THREE.MeshStandardMaterial({ color: skinTone, roughness: 0.78 });
  const hairMat = new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.9 });

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.76, 0.18), legMat);
  leftLeg.position.set(-0.1, 0.38, 0);
  leftLeg.castShadow = true;
  leftLeg.name = 'legL';
  g.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.76, 0.18), legMat);
  rightLeg.position.set(0.1, 0.38, 0);
  rightLeg.castShadow = true;
  rightLeg.name = 'legR';
  g.add(rightLeg);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), shirtMat);
  torso.position.y = 1.06;
  torso.castShadow = true;
  g.add(torso);

  for (const side of [-1, 1] as const) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.52, 0.14), shirtMat);
    arm.position.set(side * 0.29, 1.04, 0);
    g.add(arm);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), skinMat);
  head.position.y = 1.56;
  head.castShadow = true;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.195, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
  hair.position.y = 1.58;
  g.add(hair);

  return g;
}

function createDogMesh(color: string): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.88 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.8 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.86), mat);
  body.position.y = 0.34;
  body.castShadow = true;
  g.add(body);

  for (const [lx, lz] of [
    [-0.14, -0.28],
    [0.14, -0.28],
    [-0.14, 0.28],
    [0.14, 0.28],
  ]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.26, 0.1), mat);
    leg.position.set(lx, 0.13, lz);
    g.add(leg);
  }

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.34), mat);
  head.position.set(0, 0.5, -0.45);
  g.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.18), darkMat);
  snout.position.set(0, 0.44, -0.64);
  g.add(snout);

  for (const side of [-1, 1] as const) {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.12), darkMat);
    ear.position.set(side * 0.17, 0.56, -0.4);
    ear.rotation.z = side * 0.25;
    g.add(ear);
  }

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.07), mat);
  tail.position.set(0, 0.54, 0.45);
  tail.rotation.x = 0.55;
  tail.name = 'tail';
  g.add(tail);
  return g;
}

export interface ObstacleMeshBundle {
  root: THREE.Group;
  partLeft?: THREE.Group;
  partRight?: THREE.Group;
  hornMarker?: THREE.Mesh;
  steamPuffs?: THREE.Sprite[];
  people?: THREE.Group[];
  dogs?: THREE.Group[];
}

export function createObstacleMesh(kind: ObstacleKind, textures: TextureLibrary): ObstacleMeshBundle {
  const root = new THREE.Group();

  if (kind === 'auto') {
    root.add(makeShadowBlob(textures, 2.05, 3.2));
    const greenMat = new THREE.MeshStandardMaterial({ color: '#15803d', roughness: 0.38, metalness: 0.18 });
    const yellowMat = new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.45 });
    const canopyMat = new THREE.MeshStandardMaterial({ color: '#1f2937', roughness: 0.85 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.72, 2.48), greenMat);
    chassis.position.y = 0.54;
    chassis.castShadow = true;
    root.add(chassis);

    const yellowBand = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.26, 2.42), yellowMat);
    yellowBand.position.y = 0.84;
    root.add(yellowBand);

    // Classic curved auto canopy top
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.82, 1.98), canopyMat);
    canopy.position.set(0, 1.38, 0.2);
    canopy.castShadow = true;
    root.add(canopy);

    // Iconic painted rear "HORN OK PLEASE" plate facing the player!
    const backSign = new THREE.Mesh(
      new THREE.PlaneGeometry(1.18, 0.44),
      new THREE.MeshBasicMaterial({ map: textures.autoBackPlate }),
    );
    backSign.position.set(0, 0.62, 1.255);
    root.add(backSign);

    // Tail lights facing player + driver silhouette visible inside
    for (const sx of [-0.62, 0.62]) {
      const tLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.12, 0.06),
        new THREE.MeshBasicMaterial({ color: '#ef4444' }),
      );
      tLight.position.set(sx, 0.56, 1.25);
      root.add(tLight);
    }

    const driver = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 8, 8),
      new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.8 }),
    );
    driver.position.set(0, 1.36, -0.35);
    root.add(driver);

    const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.1), darkMat);
    rearBumper.position.set(0, 0.28, 1.28);
    root.add(rearBumper);

    for (const [wx, wz] of [
      [-0.72, 0.82],
      [0.72, 0.82],
      [0, -1.0],
    ] as const) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.18, 12), darkMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(wx, 0.27, wz);
      root.add(w);
    }
    return { root };
  }

  if (kind === 'chai_cart' || kind === 'fruit_stall' || kind === 'corner_vendor') {
    root.add(makeShadowBlob(textures, 2.05, 2.25));
    const woodMat = new THREE.MeshStandardMaterial({ color: '#78350f', roughness: 0.9 });
    const awningTex =
      kind === 'chai_cart'
        ? textures.stripeAwnings[2]
        : kind === 'fruit_stall'
          ? textures.stripeAwnings[1]
          : textures.stripeAwnings[0];

    const table = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.9, 1.52), woodMat);
    table.position.y = 0.68;
    table.castShadow = true;
    root.add(table);

    // Spoked wooden wheels
    const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.12, 12);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.85 });
    for (const sx of [-0.94, 0.94]) {
      const wheel = new THREE.Mesh(wheelGeo, wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, 0.34, 0);
      wheel.castShadow = true;
      root.add(wheel);
    }

    const canopy = new THREE.Mesh(
      new THREE.BoxGeometry(1.96, 0.12, 1.76),
      new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.85 }),
    );
    canopy.position.y = 2.18;
    canopy.castShadow = true;
    root.add(canopy);

    for (const [px, pz] of [
      [-0.82, -0.66],
      [0.82, -0.66],
      [-0.82, 0.66],
      [0.82, 0.66],
    ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.18, 0.07), woodMat);
      post.position.set(px, 1.58, pz);
      root.add(post);
    }

    const steamPuffs: THREE.Sprite[] = [];
    if (kind === 'chai_cart') {
      const kettle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.28, 0.38, 12),
        new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.78, roughness: 0.25 }),
      );
      kettle.position.set(0, 1.32, 0);
      root.add(kettle);

      // Rising animated steam sprites
      for (let i = 0; i < 3; i++) {
        const sp = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: textures.dustPuff,
            transparent: true,
            opacity: 0.5,
            depthWrite: false,
          }),
        );
        sp.position.set((i - 1) * 0.12, 1.6 + i * 0.28, 0);
        sp.scale.set(0.5, 0.5, 1);
        root.add(sp);
        steamPuffs.push(sp);
      }
    } else {
      const colors = ['#facc15', '#ef4444', '#fb923c', '#22c55e'];
      for (let i = 0; i < 4; i++) {
        const pile = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.22, 0),
          new THREE.MeshStandardMaterial({ color: colors[i], roughness: 0.7 }),
        );
        pile.position.set((i - 1.5) * 0.38, 1.28, (i % 2) * 0.18 - 0.08);
        root.add(pile);
      }
    }
    return { root, steamPuffs };
  }

  if (kind === 'drums') {
    root.add(makeShadowBlob(textures, 1.85, 1.65));
    const blueMat = new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.4, metalness: 0.1 });
    const orangeMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.45 });
    for (let i = 0; i < 3; i++) {
      const d = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.34, 0.96, 12),
        i === 1 ? orangeMat : blueMat,
      );
      d.position.set((i - 1) * 0.56, 0.48, i === 1 ? -0.35 : 0.2);
      d.castShadow = true;
      root.add(d);
    }
    return { root };
  }

  if (kind === 'bicycle') {
    root.add(makeShadowBlob(textures, 1.2, 2.0));
    const rider = createPersonMesh('#e2e8f0', '#1e3a8a');
    rider.position.set(0, 0.25, 0);
    root.add(rider);
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.08, 14);
    const wheelMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.8 });
    for (const wz of [-0.56, 0.56]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(0, 0.38, wz);
      root.add(w);
    }
    const milkCanMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.82, roughness: 0.22 });
    for (const sx of [-0.36, 0.36]) {
      const can = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.58, 10), milkCanMat);
      can.position.set(sx, 0.72, 0.42);
      root.add(can);
    }
    return { root, people: [rider] };
  }

  // Full-width HORN events split cleanly into partLeft & partRight groups so honking parts the crowd!
  const partLeft = new THREE.Group();
  const partRight = new THREE.Group();
  const people: THREE.Group[] = [];
  const dogs: THREE.Group[] = [];
  root.add(partLeft, partRight);

  if (kind === 'horn_dogs') {
    const d1 = createDogMesh('#c28840');
    d1.position.set(-1.35, 0, 0);
    partLeft.add(d1);
    const d2 = createDogMesh('#785537');
    d2.position.set(1.35, 0, 0);
    partRight.add(d2);
    const d3 = createDogMesh('#f5e6d3');
    d3.rotation.y = Math.PI / 2;
    d3.position.set(-0.15, 0, -0.35);
    partLeft.add(d3);
    dogs.push(d1, d2, d3);
  } else if (kind === 'horn_procession') {
    const cartMat = new THREE.MeshStandardMaterial({ color: '#92400e', roughness: 0.88 });
    const leftCart = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.08, 1.4), cartMat);
    leftCart.position.set(-1.8, 0.66, 0);
    leftCart.castShadow = true;
    partLeft.add(leftCart);
    const p1 = createPersonMesh('#ec4899', '#334155');
    p1.position.set(-0.68, 0, 0.35);
    partLeft.add(p1);

    const rightCart = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.08, 1.4), cartMat);
    rightCart.position.set(1.8, 0.66, 0);
    rightCart.castShadow = true;
    partRight.add(rightCart);
    const p2 = createPersonMesh('#facc15', '#1e40af');
    p2.position.set(0.68, 0, -0.3);
    partRight.add(p2);
    people.push(p1, p2);
  } else {
    // Market crowd spanning all 3 lanes
    const shirtColors = ['#f97316', '#10b981', '#ec4899', '#3b82f6', '#eab308', '#a855f7'];
    const skinTones = ['#c68642', '#a86b38', '#d49a6a'];
    [-2.7, -1.65, -0.58].forEach((x, idx) => {
      const p = createPersonMesh(shirtColors[idx], '#1f2937', skinTones[idx % skinTones.length]);
      p.position.set(x, 0, (idx % 2) * 0.42);
      partLeft.add(p);
      people.push(p);
    });
    [0.58, 1.65, 2.7].forEach((x, idx) => {
      const p = createPersonMesh(shirtColors[idx + 3], '#334155', skinTones[(idx + 1) % skinTones.length]);
      p.position.set(x, 0, ((idx + 1) % 2) * 0.42);
      partRight.add(p);
      people.push(p);
    });
  }

  // Pulsing amber horn beacon above full-width obstacles
  const hornMarker = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshBasicMaterial({ color: '#facc15' }),
  );
  hornMarker.position.set(0, 3.0, 0);
  root.add(hornMarker);

  return { root, partLeft, partRight, hornMarker, people, dogs };
}
