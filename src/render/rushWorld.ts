import * as THREE from 'three';
import { LANE_WIDTH, laneToX } from '../core/physics';
import type { GameSnapshot, ObstacleInstance } from '../core/types';
import { createObstacleMesh, createPlayerScooter, type ObstacleMeshBundle, type ScooterRig } from './entities';
import { createMarketKit, type MarketSegmentHandle } from './marketKit';
import type { TextureLibrary } from './textures';

const SEGMENT_LENGTH = 22;
const SEGMENT_COUNT = 8;
const ROAD_WIDTH = LANE_WIDTH * 3 + 1.2;

interface DustParticle {
  sprite: THREE.Sprite;
  life: number;
  maxLife: number;
  vx: number;
  vy: number;
  vz: number;
}

export class RushWorld {
  private readonly segments: MarketSegmentHandle[] = [];
  private readonly obstacleGroup = new THREE.Group();
  private readonly activeMeshes = new Map<number, ObstacleMeshBundle[]>();
  private readonly scooter: ScooterRig;
  private readonly textures: TextureLibrary;
  private readonly sunMotes: THREE.Points;
  private readonly exhaustPuffs: DustParticle[] = [];
  private puffTimer = 0;
  private lastScrollDist = 0;

  constructor(scene: THREE.Scene, textures: TextureLibrary) {
    this.textures = textures;
    const kit = createMarketKit(textures);

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = kit.buildSegment(i, SEGMENT_LENGTH, ROAD_WIDTH);
      seg.group.position.z = 12 - i * SEGMENT_LENGTH;
      this.segments.push(seg);
      scene.add(seg.group);
    }

    this.scooter = createPlayerScooter(textures);
    this.scooter.root.position.set(0, 0, 0);
    scene.add(this.scooter.root);
    scene.add(this.obstacleGroup);

    // Floating sunlit dust motes drifting across the morning bazaar
    const moteCount = 90;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 14;
      motePositions[i * 3 + 1] = 0.6 + Math.random() * 6.5;
      motePositions[i * 3 + 2] = -Math.random() * 58 + 6;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    this.sunMotes = new THREE.Points(
      moteGeo,
      new THREE.PointsMaterial({
        map: textures.dustPuff,
        color: '#fff7d6',
        size: 0.22,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
      }),
    );
    scene.add(this.sunMotes);
  }

  private spawnRoadPuff(scene: THREE.Scene, x: number, isBoost: boolean): void {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textures.dustPuff,
        color: isBoost ? '#fef08a' : '#e7d5bc',
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    );
    sp.position.set(x + (Math.random() - 0.5) * 0.25, 0.22, 1.08);
    sp.scale.set(0.32, 0.32, 1);
    scene.add(sp);
    this.exhaustPuffs.push({
      sprite: sp,
      life: 0,
      maxLife: 0.48,
      vx: (Math.random() - 0.5) * 0.9,
      vy: 0.7 + Math.random() * 0.5,
      vz: 4.5 + Math.random() * 2.5,
    });
  }

  public sync(
    snapshot: GameSnapshot,
    camera: THREE.PerspectiveCamera,
    elapsedVisualTime: number,
    scene: THREE.Scene,
  ): void {
    // Scroll road segments infinitely along +Z
    const deltaDist = snapshot.distanceMeters - this.lastScrollDist;
    this.lastScrollDist = snapshot.distanceMeters;
    const wrapDelta = deltaDist > 50 || deltaDist < -50 ? 0 : deltaDist;

    this.segments.forEach((seg, segIdx) => {
      seg.group.position.z += wrapDelta;
      if (seg.group.position.z > 24) {
        seg.group.position.z -= SEGMENT_COUNT * SEGMENT_LENGTH;
      }
      // Subtle breeze sway on marigold garlands & hanging laundry
      for (const line of seg.swayLines) {
        line.rotation.x = Math.sin(elapsedVisualTime * 2.1 + segIdx * 1.4) * 0.045;
      }
    });

    // Drift golden morning dust motes past camera
    const posAttr = this.sunMotes.geometry.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      let z = posAttr.getZ(i) + wrapDelta * 0.65;
      let y = posAttr.getY(i) + Math.sin(elapsedVisualTime * 1.5 + i) * 0.004;
      if (z > 8) z = -56;
      if (y < 0.4) y = 6.5;
      posAttr.setZ(i, z);
      posAttr.setY(i, y);
    }
    posAttr.needsUpdate = true;

    // Animate player scooter position, subtle road vibration, rider torso lean, wheels & horn shockwaves
    const p = snapshot.player;
    this.scooter.root.position.x = p.x;
    const speedBob = Math.sin(elapsedVisualTime * (snapshot.phase === 'title' ? 7 : 18)) * 0.028;
    this.scooter.body.position.y = p.bumpTimer > 0 ? Math.abs(Math.sin(elapsedVisualTime * 30)) * 0.14 : speedBob;
    this.scooter.body.rotation.z = p.tilt;
    this.scooter.body.rotation.y = p.tilt * 0.25;
    // Expressive rider leans slightly deeper than chassis + turns handlebars & helmet into turns
    this.scooter.riderTorso.rotation.z = p.tilt * 0.48;
    this.scooter.riderTorso.rotation.x = p.boostTimer > 0 ? 0.14 : 0;
    this.scooter.handleGroup.rotation.y = p.tilt * 0.65;
    this.scooter.headGroup.rotation.y = p.tilt * 0.52;
    this.scooter.headGroup.rotation.z = -p.tilt * 0.18;

    // Speed-reactive fluttering saffron scarf!
    const flutterFreq = 10 + snapshot.speed * 0.35;
    const flutterAmp = 0.18 + Math.min(0.28, snapshot.speed * 0.008);
    this.scooter.scarfSegments.forEach((seg, idx) => {
      seg.rotation.x =
        (idx === 0 ? Math.PI / 2 + 0.18 : 0) +
        Math.sin(elapsedVisualTime * flutterFreq - idx * 1.1) * flutterAmp;
      seg.rotation.z =
        p.tilt * (0.45 + idx * 0.28) +
        Math.cos(elapsedVisualTime * (flutterFreq * 0.7) - idx) * (flutterAmp * 0.55);
    });

    const wheelSpin = snapshot.speed * 0.085;
    this.scooter.wheelFront.rotation.x -= wheelSpin;
    this.scooter.wheelRear.rotation.x -= wheelSpin;

    // Emit road dust puffs behind the scooter while moving
    if (snapshot.phase === 'playing') {
      this.puffTimer -= 1 / 60;
      if (this.puffTimer <= 0) {
        this.puffTimer = p.boostTimer > 0 ? 0.05 : 0.11;
        this.spawnRoadPuff(scene, p.x, p.boostTimer > 0);
      }
    }

    // Update & recycle dust puffs
    for (let i = this.exhaustPuffs.length - 1; i >= 0; i--) {
      const puff = this.exhaustPuffs[i];
      puff.life += 1 / 60;
      const t = puff.life / puff.maxLife;
      if (t >= 1) {
        scene.remove(puff.sprite);
        puff.sprite.material.dispose();
        this.exhaustPuffs.splice(i, 1);
      } else {
        puff.sprite.position.x += puff.vx * (1 / 60);
        puff.sprite.position.y += puff.vy * (1 / 60);
        puff.sprite.position.z += puff.vz * (1 / 60);
        const s = 0.32 + t * 0.9;
        puff.sprite.scale.set(s, s, 1);
        (puff.sprite.material as THREE.SpriteMaterial).opacity = (1 - t) * 0.5;
      }
    }

    // Dual concentric expanding golden horn soundwaves
    const ringMat = this.scooter.hornRing.material as THREE.MeshBasicMaterial;
    const outerMat = this.scooter.hornRingOuter.material as THREE.MeshBasicMaterial;
    if (p.hornPulse > 0.01) {
      const s = 1 + (1 - p.hornPulse) * 4.8;
      this.scooter.hornRing.scale.set(s, s, 1);
      ringMat.opacity = p.hornPulse * 0.85;

      const s2 = 0.85 + (1 - p.hornPulse) * 6.5;
      this.scooter.hornRingOuter.scale.set(s2, s2, 1);
      outerMat.opacity = p.hornPulse * 0.55;
    } else {
      ringMat.opacity = 0;
      outerMat.opacity = 0;
    }

    // Sync active obstacle meshes cleanly + animate steam, stride & tails
    const liveIds = new Set<number>();
    for (const obs of snapshot.obstacles) {
      liveIds.add(obs.id);
      let bundles = this.activeMeshes.get(obs.id);
      if (!bundles) {
        bundles = this.spawnVisualForObstacle(obs);
        this.activeMeshes.set(obs.id, bundles);
      }

      if (obs.isHornEvent) {
        const bundle = bundles[0];
        bundle.root.position.set(0, 0, obs.z);
        const shift = obs.partProgress * 2.65;
        if (bundle.partLeft) bundle.partLeft.position.x = -shift;
        if (bundle.partRight) bundle.partRight.position.x = shift;
        if (bundle.hornMarker) {
          bundle.hornMarker.visible = !obs.parted;
          bundle.hornMarker.rotation.y = elapsedVisualTime * 3.8;
          bundle.hornMarker.position.y = 3.0 + Math.sin(elapsedVisualTime * 8.5) * 0.22;
        }
        // Subtle lively motion for waiting pedestrians & street dogs
        if (bundle.people) {
          bundle.people.forEach((person, idx) => {
            const legL = person.getObjectByName('legL');
            const legR = person.getObjectByName('legR');
            const swing = Math.sin(elapsedVisualTime * 5 + idx * 1.3) * (obs.parted ? 0.35 : 0.12);
            if (legL) legL.rotation.x = swing;
            if (legR) legR.rotation.x = -swing;
          });
        }
        if (bundle.dogs) {
          bundle.dogs.forEach((dog, idx) => {
            const tail = dog.getObjectByName('tail');
            if (tail) tail.rotation.z = Math.sin(elapsedVisualTime * 11 + idx * 2) * 0.4;
          });
        }
      } else {
        obs.blockedLanes.forEach((lane, idx) => {
          const bundle = bundles?.[idx];
          if (!bundle) return;
          bundle.root.position.set(laneToX(lane), 0, obs.z);
          if (obs.outcome === 'hit') {
            bundle.root.rotation.z = 0.22 * Math.sin(elapsedVisualTime * 25);
          }
          // Rising masala chai steam puffs
          if (bundle.steamPuffs) {
            bundle.steamPuffs.forEach((sp, sIdx) => {
              const phase = (elapsedVisualTime * 0.9 + sIdx * 0.33) % 1;
              sp.position.y = 1.55 + phase * 1.05;
              sp.position.x = Math.sin(elapsedVisualTime * 2.5 + sIdx) * 0.18;
              const s = 0.38 + phase * 0.52;
              sp.scale.set(s, s, 1);
              (sp.material as THREE.SpriteMaterial).opacity = (1 - phase) * 0.48;
            });
          }
          // Subtle pedaling leg motion on milk cyclist
          if (bundle.people) {
            bundle.people.forEach((person) => {
              const legL = person.getObjectByName('legL');
              const legR = person.getObjectByName('legR');
              const ped = Math.sin(elapsedVisualTime * 8.5) * 0.36;
              if (legL) legL.rotation.x = ped;
              if (legR) legR.rotation.x = -ped;
            });
          }
        });
      }
    }

    // Remove meshes for despawned obstacles
    for (const [id, bundles] of this.activeMeshes.entries()) {
      if (!liveIds.has(id)) {
        for (const b of bundles) this.obstacleGroup.remove(b.root);
        this.activeMeshes.delete(id);
      }
    }

    // Dynamic chase camera with subtle banking, speed surge, and bump shake
    const isPortrait = camera.aspect < 0.85;
    const baseZ = isPortrait ? 8.1 : 6.45;
    const baseY = isPortrait ? 4.55 : 3.82;
    const shakeX = snapshot.shakeIntensity > 0 ? (Math.random() - 0.5) * 0.45 * snapshot.shakeIntensity : 0;
    const shakeY = snapshot.shakeIntensity > 0 ? (Math.random() - 0.5) * 0.32 * snapshot.shakeIntensity : 0;

    if (snapshot.phase === 'title') {
      camera.position.set(Math.sin(elapsedVisualTime * 0.45) * 0.85, baseY + 0.32, baseZ + 0.45);
      camera.lookAt(0, 1.55, -18);
    } else {
      const targetCamX = p.x * 0.52 + shakeX;
      camera.position.x += (targetCamX - camera.position.x) * 0.14;
      camera.position.y = baseY + shakeY;
      camera.position.z = baseZ - (p.boostTimer > 0 ? 0.38 : 0);
      camera.lookAt(p.x * 0.32, 1.38, -18);
      camera.rotation.z = -p.tilt * 0.085;
    }
  }

  private spawnVisualForObstacle(obs: ObstacleInstance): ObstacleMeshBundle[] {
    const bundles: ObstacleMeshBundle[] = [];
    if (obs.isHornEvent) {
      const b = createObstacleMesh(obs.kind, this.textures);
      b.root.position.set(0, 0, obs.z);
      this.obstacleGroup.add(b.root);
      bundles.push(b);
    } else {
      for (const lane of obs.blockedLanes) {
        const b = createObstacleMesh(obs.kind, this.textures);
        b.root.position.set(laneToX(lane), 0, obs.z);
        this.obstacleGroup.add(b.root);
        bundles.push(b);
      }
    }
    return bundles;
  }

  public clearObstacles(): void {
    for (const bundles of this.activeMeshes.values()) {
      for (const b of bundles) this.obstacleGroup.remove(b.root);
    }
    this.activeMeshes.clear();
    this.lastScrollDist = 0;
  }
}
