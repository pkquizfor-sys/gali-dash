import * as THREE from 'three';
import { LANE_WIDTH, laneToX } from '../core/physics';
import type { GameSnapshot, ObstacleInstance } from '../core/types';
import { createObstacleMesh, createPlayerScooter, type ObstacleMeshBundle, type ScooterRig } from './entities';
import { createMarketKit } from './marketKit';
import type { TextureLibrary } from './textures';

const SEGMENT_LENGTH = 22;
const SEGMENT_COUNT = 7;
const ROAD_WIDTH = LANE_WIDTH * 3 + 1.2;

export class RushWorld {
  private readonly segments: THREE.Group[] = [];
  private readonly obstacleGroup = new THREE.Group();
  private readonly activeMeshes = new Map<number, ObstacleMeshBundle[]>();
  private readonly scooter: ScooterRig;
  private readonly textures: TextureLibrary;
  private lastScrollDist = 0;

  constructor(scene: THREE.Scene, textures: TextureLibrary) {
    this.textures = textures;
    const kit = createMarketKit(textures);

    for (let i = 0; i < SEGMENT_COUNT; i++) {
      const seg = kit.buildSegment(i, SEGMENT_LENGTH, ROAD_WIDTH);
      seg.position.z = 12 - i * SEGMENT_LENGTH;
      this.segments.push(seg);
      scene.add(seg);
    }

    this.scooter = createPlayerScooter(textures);
    this.scooter.root.position.set(0, 0, 0);
    scene.add(this.scooter.root);
    scene.add(this.obstacleGroup);
  }

  public sync(snapshot: GameSnapshot, camera: THREE.PerspectiveCamera, elapsedVisualTime: number): void {
    // Scroll road segments infinitely along +Z
    const deltaDist = snapshot.distanceMeters - this.lastScrollDist;
    this.lastScrollDist = snapshot.distanceMeters;
    const wrapDelta = deltaDist > 50 || deltaDist < -50 ? 0 : deltaDist;

    for (const seg of this.segments) {
      seg.position.z += wrapDelta;
      if (seg.position.z > 24) {
        seg.position.z -= SEGMENT_COUNT * SEGMENT_LENGTH;
      }
    }

    // Animate player scooter position, tilt, bob, wheels & horn ripple
    const p = snapshot.player;
    this.scooter.root.position.x = p.x;
    const speedBob = Math.sin(elapsedVisualTime * (snapshot.phase === 'title' ? 7 : 15)) * 0.035;
    this.scooter.body.position.y = p.bumpTimer > 0 ? Math.abs(Math.sin(elapsedVisualTime * 28)) * 0.14 : speedBob;
    this.scooter.body.rotation.z = p.tilt;
    this.scooter.body.rotation.y = p.tilt * 0.25;

    const wheelSpin = snapshot.speed * 0.08;
    this.scooter.wheelFront.rotation.x -= wheelSpin;
    this.scooter.wheelRear.rotation.x -= wheelSpin;

    // Horn expanding yellow wave ring
    const ringMat = this.scooter.hornRing.material as THREE.MeshBasicMaterial;
    if (p.hornPulse > 0.01) {
      const s = 1 + (1 - p.hornPulse) * 4.5;
      this.scooter.hornRing.scale.set(s, s, 1);
      ringMat.opacity = p.hornPulse * 0.85;
    } else {
      ringMat.opacity = 0;
    }

    // Sync active obstacle meshes cleanly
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
        const shift = obs.partProgress * 2.55;
        if (bundle.partLeft) bundle.partLeft.position.x = -shift;
        if (bundle.partRight) bundle.partRight.position.x = shift;
        if (bundle.hornMarker) {
          bundle.hornMarker.visible = !obs.parted;
          bundle.hornMarker.rotation.y = elapsedVisualTime * 3.5;
          bundle.hornMarker.position.y = 2.95 + Math.sin(elapsedVisualTime * 8) * 0.22;
        }
      } else {
        obs.blockedLanes.forEach((lane, idx) => {
          const bundle = bundles?.[idx];
          if (!bundle) return;
          bundle.root.position.set(laneToX(lane), 0, obs.z);
          if (obs.outcome === 'hit') {
            bundle.root.rotation.z = 0.22 * Math.sin(elapsedVisualTime * 25);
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
    const baseZ = isPortrait ? 8.2 : 6.7;
    const baseY = isPortrait ? 4.8 : 4.05;
    const shakeX = snapshot.shakeIntensity > 0 ? (Math.random() - 0.5) * 0.45 * snapshot.shakeIntensity : 0;
    const shakeY = snapshot.shakeIntensity > 0 ? (Math.random() - 0.5) * 0.32 * snapshot.shakeIntensity : 0;

    if (snapshot.phase === 'title') {
      camera.position.set(Math.sin(elapsedVisualTime * 0.45) * 0.9, baseY + 0.35, baseZ + 0.5);
      camera.lookAt(0, 1.5, -14);
    } else {
      const targetCamX = p.x * 0.52 + shakeX;
      camera.position.x += (targetCamX - camera.position.x) * 0.14;
      camera.position.y = baseY + shakeY;
      camera.position.z = baseZ - (p.boostTimer > 0 ? 0.35 : 0);
      camera.lookAt(p.x * 0.32, 1.32, -16);
      camera.rotation.z = -p.tilt * 0.08;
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
