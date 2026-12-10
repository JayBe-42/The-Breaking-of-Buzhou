import {
  CapsuleGeometry,
  Color,
  Mesh,
  MeshStandardMaterial,
  PCFShadowMap,
  PlaneGeometry,
  Quaternion,
  Scene,
  SRGBColorSpace,
  Vector3,
  WebGLRenderer,
} from 'three';
import {
  BACKGROUND_COLOUR,
  CAPSULE_CAP_SEGMENTS,
  CAPSULE_COLOUR,
  CAPSULE_HALF_HEIGHT,
  CAPSULE_RADIAL_SEGMENTS,
  CAPSULE_RADIUS,
  GROUND_COLOUR,
  GROUND_HALF_EXTENT,
  MAX_PIXEL_RATIO,
} from '../data/balance';
import type { SimBody, SimWorld } from '../sim/world';
import { createCamera, setCameraAspect } from './camera';
import { addLighting } from './lighting';

export interface GameView {
  /** Draw one frame, interpolating sim state by alpha ∈ [0, 1). */
  draw: (alpha: number) => void;
  resize: (width: number, height: number) => void;
}

function createGround(): Mesh {
  const size = GROUND_HALF_EXTENT * 2;
  const ground = new Mesh(new PlaneGeometry(size, size), new MeshStandardMaterial({ color: GROUND_COLOUR }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  return ground;
}

function createCapsule(): Mesh {
  // three's CapsuleGeometry takes the full cylinder length; Rapier takes the half-height.
  const geometry = new CapsuleGeometry(
    CAPSULE_RADIUS,
    CAPSULE_HALF_HEIGHT * 2,
    CAPSULE_CAP_SEGMENTS,
    CAPSULE_RADIAL_SEGMENTS,
  );
  const capsule = new Mesh(geometry, new MeshStandardMaterial({ color: CAPSULE_COLOUR }));
  capsule.castShadow = true;
  return capsule;
}

/** Scratch objects reused every frame: no allocation in the draw path (CLAUDE.md rule 6). */
const prevPos = new Vector3();
const prevRot = new Quaternion();
const currRot = new Quaternion();

/** Render reads, never writes, sim state (PLAN.md §5.1). */
function interpolate(mesh: Mesh, body: SimBody, alpha: number): void {
  prevPos.set(body.prevPos.x, body.prevPos.y, body.prevPos.z);
  mesh.position.set(body.pos.x, body.pos.y, body.pos.z);
  mesh.position.lerpVectors(prevPos, mesh.position, alpha);
  prevRot.set(body.prevRot.x, body.prevRot.y, body.prevRot.z, body.prevRot.w);
  currRot.set(body.rot.x, body.rot.y, body.rot.z, body.rot.w);
  mesh.quaternion.slerpQuaternions(prevRot, currRot, alpha);
}

export function createGameView(container: HTMLElement, sim: SimWorld): GameView {
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO));
  container.appendChild(renderer.domElement);

  const scene = new Scene();
  scene.background = new Color(BACKGROUND_COLOUR);
  addLighting(scene);
  scene.add(createGround());
  const capsule = createCapsule();
  scene.add(capsule);

  const camera = createCamera(1);

  return {
    draw: (alpha) => {
      interpolate(capsule, sim.capsule, alpha);
      renderer.render(scene, camera);
    },
    resize: (width, height) => {
      renderer.setSize(width, height, false);
      setCameraAspect(camera, width / Math.max(height, 1));
    },
  };
}
