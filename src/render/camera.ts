import { PerspectiveCamera } from 'three';
import {
  CAMERA_FAR,
  CAMERA_FOV,
  CAMERA_LOOK_HEIGHT,
  CAMERA_NEAR,
  CAMERA_OFFSET_Y,
  CAMERA_OFFSET_Z,
} from '../data/balance';

/**
 * M0: a fixed camera at the PLAN.md §7 rest pose, framing the origin.
 * The spring-damper rig with lead target and dead zone replaces this from M1.
 */
export function createCamera(aspect: number): PerspectiveCamera {
  const camera = new PerspectiveCamera(CAMERA_FOV, aspect, CAMERA_NEAR, CAMERA_FAR);
  camera.position.set(0, CAMERA_LOOK_HEIGHT + CAMERA_OFFSET_Y, CAMERA_OFFSET_Z);
  camera.lookAt(0, CAMERA_LOOK_HEIGHT, 0);
  return camera;
}

export function setCameraAspect(camera: PerspectiveCamera, aspect: number): void {
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
}
