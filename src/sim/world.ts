import RAPIER from '@dimforge/rapier3d-compat';
import {
  CAPSULE_HALF_HEIGHT,
  CAPSULE_RADIUS,
  CAPSULE_SPAWN_Y,
  GRAVITY,
  GROUND_HALF_EXTENT,
  GROUND_HALF_THICKNESS,
  SIM_DT,
} from '../data/balance';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface Quat {
  x: number;
  y: number;
  z: number;
  w: number;
}

/** A simulated body as render sees it: current and previous tick, for interpolation (§5.1). */
export interface SimBody {
  readonly pos: Vec3;
  readonly prevPos: Vec3;
  readonly rot: Quat;
  readonly prevRot: Quat;
}

export interface SimWorld {
  /** M0 stand-in for the player: a capsule dropped onto the ground. Replaced in M1. */
  readonly capsule: SimBody;
  /** Advance one fixed step of SIM_DT. */
  step: () => void;
  /** Free the Rapier world's WASM memory. */
  dispose: () => void;
}

/** Load Rapier's WASM. Must resolve before createSimWorld() (CLAUDE.md known traps). */
export async function initPhysics(): Promise<void> {
  await RAPIER.init();
}

function createBody(): SimBody {
  return {
    pos: { x: 0, y: 0, z: 0 },
    prevPos: { x: 0, y: 0, z: 0 },
    rot: { x: 0, y: 0, z: 0, w: 1 },
    prevRot: { x: 0, y: 0, z: 0, w: 1 },
  };
}

function copyVec(into: Vec3, from: Vec3): void {
  into.x = from.x;
  into.y = from.y;
  into.z = from.z;
}

function copyQuat(into: Quat, from: Quat): void {
  copyVec(into, from);
  into.w = from.w;
}

function addGround(world: RAPIER.World): void {
  const ground = RAPIER.ColliderDesc.cuboid(GROUND_HALF_EXTENT, GROUND_HALF_THICKNESS, GROUND_HALF_EXTENT)
    .setTranslation(0, -GROUND_HALF_THICKNESS, 0);
  world.createCollider(ground);
}

function addCapsule(world: RAPIER.World): RAPIER.RigidBody {
  const bodyDesc = RAPIER.RigidBodyDesc.dynamic().setTranslation(0, CAPSULE_SPAWN_Y, 0).lockRotations();
  const body = world.createRigidBody(bodyDesc);
  world.createCollider(RAPIER.ColliderDesc.capsule(CAPSULE_HALF_HEIGHT, CAPSULE_RADIUS), body);
  return body;
}

export function createSimWorld(): SimWorld {
  const world = new RAPIER.World({ x: 0, y: GRAVITY, z: 0 });
  world.timestep = SIM_DT;
  addGround(world);
  const rigid = addCapsule(world);
  const capsule = createBody();

  function readBack(): void {
    copyVec(capsule.pos, rigid.translation());
    copyQuat(capsule.rot, rigid.rotation());
  }

  readBack();
  copyVec(capsule.prevPos, capsule.pos);
  copyQuat(capsule.prevRot, capsule.rot);

  return {
    capsule,
    step: () => {
      copyVec(capsule.prevPos, capsule.pos);
      copyQuat(capsule.prevRot, capsule.rot);
      world.step();
      readBack();
    },
    dispose: () => world.free(),
  };
}
