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
  headGroup: THREE.Group;
  handleGroup: THREE.Group;
  scarfSegments: THREE.Mesh[];
  hornRing: THREE.Mesh;
  hornRingOuter: THREE.Mesh;
  wheelFront: THREE.Mesh;
  wheelRear: THREE.Mesh;
}

export function createPlayerScooter(textures: TextureLibrary): ScooterRig {
  const root = new THREE.Group();
  root.add(makeShadowBlob(textures, 1.72, 2.95));

  const body = new THREE.Group();
  root.add(body);

  // Rich vintage-modern Indian scooter palette (peacock teal, cream trim, brass-chrome, indigo ink)
  const paintMat = new THREE.MeshStandardMaterial({ color: '#0e8f8b', roughness: 0.24, metalness: 0.34 });
  const coralTrimMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.35, metalness: 0.12 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#fff3d6', roughness: 0.42, metalness: 0.08 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#17192d', roughness: 0.72 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: '#111827', roughness: 0.92 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: '#e5e7eb', roughness: 0.14, metalness: 0.92 });
  const tailMat = new THREE.MeshBasicMaterial({ color: '#ff3b30' });
  const tailGlowMat = new THREE.MeshBasicMaterial({ color: '#fca5a5', transparent: true, opacity: 0.45 });
  const helmetMat = new THREE.MeshStandardMaterial({ color: '#fff8eb', roughness: 0.2, metalness: 0.15 });
  const visorMat = new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.08, metalness: 0.88 });
  const jacketMat = new THREE.MeshStandardMaterial({ color: '#1e3a8a', roughness: 0.62 });
  const sleeveStripeMat = new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.55 });
  const denimMat = new THREE.MeshStandardMaterial({ color: '#28334e', roughness: 0.85 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: '#e11d48', roughness: 0.55 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.82, side: THREE.DoubleSide });
  const bagSideMat = new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.62 });
  const bagFrontMat = new THREE.MeshStandardMaterial({ map: textures.courierBag, roughness: 0.52 });

  // Sculpted wide tires with deep rims & chrome hubs
  const tireGeo = new THREE.CylinderGeometry(0.29, 0.29, 0.19, 18);
  const hubGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.21, 12);
  const wheelRear = new THREE.Mesh(tireGeo, rubberMat);
  wheelRear.rotation.z = Math.PI / 2;
  wheelRear.position.set(0, 0.29, 0.68);
  wheelRear.castShadow = true;
  wheelRear.add(new THREE.Mesh(hubGeo, chromeMat));
  body.add(wheelRear);

  const wheelFront = new THREE.Mesh(tireGeo, rubberMat);
  wheelFront.rotation.z = Math.PI / 2;
  wheelFront.position.set(0, 0.29, -0.82);
  wheelFront.castShadow = true;
  wheelFront.add(new THREE.Mesh(hubGeo, chromeMat));
  body.add(wheelFront);

  // Sculpted rounded Vespa/Activa-inspired rear bodywork (smooth teardrop cowls)
  const coreChassis = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.6, 8, 14), paintMat);
  coreChassis.rotation.x = Math.PI / 2;
  coreChassis.scale.set(1.06, 0.9, 1.0);
  coreChassis.position.set(0, 0.62, 0.44);
  coreChassis.castShadow = true;
  body.add(coreChassis);

  for (const side of [-1, 1] as const) {
    // Bulged glossy side pods with cream retro pinstripe bands
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 12), paintMat);
    pod.scale.set(0.66, 0.86, 1.62);
    pod.position.set(side * 0.29, 0.61, 0.48);
    pod.castShadow = true;
    body.add(pod);

    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.72), creamMat);
    stripe.position.set(side * 0.49, 0.63, 0.44);
    stripe.rotation.y = side * -0.06;
    body.add(stripe);
  }

  // Chrome exhaust pipe with sleek black heat shield
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.085, 0.72, 12), chromeMat);
  exhaust.rotation.x = Math.PI / 2 + 0.14;
  exhaust.position.set(0.45, 0.37, 0.56);
  body.add(exhaust);
  const exhaustTip = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 12), darkMat);
  exhaustTip.rotation.x = Math.PI / 2 + 0.14;
  exhaustTip.position.set(0.45, 0.32, 0.92);
  body.add(exhaustTip);

  // Cream floorboard with anti-slip rubber mat
  const floor = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.1, 0.92), creamMat);
  floor.position.set(0, 0.35, -0.18);
  body.add(floor);
  const floorMat = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.03, 0.7), darkMat);
  floorMat.position.set(0, 0.41, -0.16);
  body.add(floorMat);

  // Rounded retro front leg-shield apron
  const frontApron = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.88, 14), paintMat);
  frontApron.position.set(0, 0.78, -0.62);
  frontApron.rotation.x = 0.22;
  frontApron.castShadow = true;
  body.add(frontApron);

  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.08), coralTrimMat);
  frontTrim.position.set(0, 0.78, -0.94);
  frontTrim.rotation.x = 0.22;
  body.add(frontTrim);

  // Subtle warm headlight pool projected ahead on the asphalt
  const beam = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 4.6),
    new THREE.MeshBasicMaterial({
      map: textures.dustPuff,
      color: '#fef3c7',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
  );
  beam.rotation.x = -Math.PI / 2;
  beam.position.set(0, 0.04, -3.2);
  body.add(beam);

  // Rear mudflap, crisp GD-07 license plate, sleek LED taillight bar & chrome grab rail
  const mudguard = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.1), darkMat);
  mudguard.position.set(0, 0.34, 0.99);
  mudguard.rotation.x = -0.22;
  body.add(mudguard);

  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.38, 0.16),
    new THREE.MeshBasicMaterial({ map: textures.scooterPlate }),
  );
  plate.position.set(0, 0.5, 1.03);
  body.add(plate);

  // Sleek LED tail bar with subtle halo + amber blinkers
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.07), tailMat);
  tail.position.set(0, 0.75, 0.99);
  body.add(tail);
  const tailHalo = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.15, 0.03), tailGlowMat);
  tailHalo.position.set(0, 0.75, 1.01);
  body.add(tailHalo);

  for (const side of [-1, 1] as const) {
    const blinker = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.07, 0.07),
      new THREE.MeshBasicMaterial({ color: '#facc15' }),
    );
    blinker.position.set(side * 0.28, 0.75, 0.97);
    body.add(blinker);
  }

  // Curved chrome pillion grab rail behind seat
  const grabRail = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.035, 8, 16, Math.PI), chromeMat);
  grabRail.rotation.x = Math.PI / 2;
  grabRail.position.set(0, 0.97, 0.72);
  body.add(grabRail);

  // Contoured stitched brown-black saddle seat
  const seat = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.24, 0.52, 6, 12),
    new THREE.MeshStandardMaterial({ color: '#2b1e1a', roughness: 0.72 }),
  );
  seat.rotation.x = Math.PI / 2;
  seat.scale.set(1.16, 0.55, 1.0);
  seat.position.set(0, 0.94, 0.28);
  seat.castShadow = true;
  body.add(seat);

  // Pivoting handlebar group (turns slightly when lane-hopping!)
  const handleGroup = new THREE.Group();
  handleGroup.position.set(0, 1.24, -0.6);
  body.add(handleGroup);

  const cowlCenter = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.24), paintMat);
  handleGroup.add(cowlCenter);

  // Mini glowing digital speedometer visible from chase camera
  const speedo = new THREE.Mesh(
    new THREE.PlaneGeometry(0.22, 0.1),
    new THREE.MeshBasicMaterial({ color: '#5eead4' }),
  );
  speedo.position.set(0, 0.08, 0.125);
  speedo.rotation.x = -0.35;
  handleGroup.add(speedo);

  for (const side of [-1, 1] as const) {
    const barArm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.34, 8), darkMat);
    barArm.rotation.z = Math.PI / 2;
    barArm.position.set(side * 0.36, 0, 0.04);
    handleGroup.add(barArm);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.18, 8), rubberMat);
    grip.rotation.z = Math.PI / 2;
    grip.position.set(side * 0.48, 0, 0.05);
    handleGroup.add(grip);

    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 6), chromeMat);
    stalk.position.set(side * 0.38, 0.16, 0.02);
    stalk.rotation.z = side * -0.24;
    handleGroup.add(stalk);

    const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), chromeMat);
    mirror.scale.set(1.2, 0.72, 0.35);
    mirror.position.set(side * 0.45, 0.3, 0.02);
    handleGroup.add(mirror);
  }

  // Hero Rider legs + red sneakers resting cleanly on floorboard
  for (const side of [-1, 1] as const) {
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.28, 6, 10), denimMat);
    thigh.rotation.x = Math.PI / 2 + 0.35;
    thigh.position.set(side * 0.25, 0.85, 0.05);
    body.add(thigh);

    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.32, 6, 10), denimMat);
    shin.rotation.x = -0.18;
    shin.position.set(side * 0.27, 0.62, -0.14);
    body.add(shin);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.24), shoeMat);
    shoe.position.set(side * 0.27, 0.44, -0.22);
    body.add(shoe);
  }

  // Expressive Hero Torso (rounded athletic bomber jacket + mustard shoulder stripes)
  const riderTorso = new THREE.Group();
  riderTorso.position.set(0, 1.0, 0.18);
  body.add(riderTorso);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.34, 8, 12), jacketMat);
  torso.scale.set(1.18, 1.0, 0.78);
  torso.position.set(0, 0.34, 0);
  torso.rotation.x = 0.28;
  torso.castShadow = true;
  riderTorso.add(torso);

  // Rounded shoulders + sporty arms curving cleanly to handlebars
  for (const side of [-1, 1] as const) {
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.115, 10, 10), sleeveStripeMat);
    shoulder.position.set(side * 0.28, 0.52, -0.04);
    riderTorso.add(shoulder);

    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.48, 6, 10), jacketMat);
    arm.position.set(side * 0.36, 0.38, -0.34);
    arm.rotation.x = Math.PI / 2 - 0.36;
    arm.rotation.z = side * 0.16;
    riderTorso.add(arm);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.072, 8, 8), darkMat);
    glove.position.set(side * 0.44, 0.26, -0.66);
    riderTorso.add(glove);
  }

  // Branded insulated "GD EXPRESS" courier delivery backpack!
  const packMats = [
    bagSideMat, // +x
    bagSideMat, // -x
    new THREE.MeshStandardMaterial({ color: '#0f766e', roughness: 0.65 }), // +y top flap
    bagSideMat, // -y
    bagFrontMat, // +z facing player camera!
    bagSideMat, // -z
  ];
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.54, 0.29), packMats);
  pack.position.set(0, 0.36, 0.31);
  pack.rotation.x = 0.2;
  pack.castShadow = true;
  riderTorso.add(pack);

  // Backpack shoulder straps visible over jacket
  for (const side of [-1, 1] as const) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.34, 0.28), darkMat);
    strap.position.set(side * 0.17, 0.5, 0.1);
    strap.rotation.x = 0.28;
    riderTorso.add(strap);
  }

  // Animated 3-segment fluttering saffron scarf trailing past the rider's neck!
  const scarfSegments: THREE.Mesh[] = [];
  let scarfParent: THREE.Object3D = riderTorso;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.042, 8, 14), scarfMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.65, -0.02);
  riderTorso.add(collar);

  for (let i = 0; i < 3; i++) {
    const seg = new THREE.Mesh(
      new THREE.PlaneGeometry(0.15 - i * 0.025, 0.28),
      scarfMat,
    );
    seg.rotation.x = Math.PI / 2 + 0.18;
    if (i === 0) {
      seg.position.set(0.14, 0.64, 0.2);
    } else {
      seg.position.set(0, 0.24, 0);
    }
    scarfParent.add(seg);
    scarfSegments.push(seg);
    scarfParent = seg;
  }

  // Retro White & Saffron Racing-Stripe Helmet with glossy dark visor
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.87, -0.07);
  riderTorso.add(headGroup);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.245, 16, 14), helmetMat);
  helmet.castShadow = true;
  headGroup.add(helmet);

  // Bold saffron center racing stripe running down back of helmet
  const hStripe = new THREE.Mesh(
    new THREE.TorusGeometry(0.247, 0.045, 6, 18, Math.PI * 1.15),
    coralTrimMat,
  );
  hStripe.rotation.y = Math.PI / 2;
  hStripe.rotation.z = -0.25;
  headGroup.add(hStripe);

  // Subtle teal side trim dots on helmet
  for (const side of [-1, 1] as const) {
    const earPad = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.03, 10), paintMat);
    earPad.rotation.z = Math.PI / 2;
    earPad.position.set(side * 0.238, -0.02, 0.02);
    headGroup.add(earPad);
  }

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.16), visorMat);
  visor.position.set(0, -0.01, -0.18);
  headGroup.add(visor);

  // Dual expanding golden horn shockwave rings
  const hornRing = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.72, 32),
    new THREE.MeshBasicMaterial({
      color: '#fde047',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  hornRing.position.set(0, 1.0, -1.25);
  root.add(hornRing);

  const hornRingOuter = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.82, 32),
    new THREE.MeshBasicMaterial({
      color: '#fb923c',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    }),
  );
  hornRingOuter.position.set(0, 1.0, -1.52);
  root.add(hornRingOuter);

  return {
    root,
    body,
    riderTorso,
    headGroup,
    handleGroup,
    scarfSegments,
    hornRing,
    hornRingOuter,
    wheelFront,
    wheelRear,
  };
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
