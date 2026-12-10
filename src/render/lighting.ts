import { DirectionalLight, HemisphereLight, type Scene } from 'three';
import {
  HEMI_GROUND_COLOUR,
  HEMI_INTENSITY,
  HEMI_SKY_COLOUR,
  KEY_LIGHT_COLOUR,
  KEY_LIGHT_INTENSITY,
  KEY_LIGHT_POSITION,
  SHADOW_HALF_EXTENT,
  SHADOW_MAP_SIZE,
} from '../data/balance';

/** Greybox lighting: hemisphere fill plus one shadow-casting key light. */
export function addLighting(scene: Scene): void {
  scene.add(new HemisphereLight(HEMI_SKY_COLOUR, HEMI_GROUND_COLOUR, HEMI_INTENSITY));

  const key = new DirectionalLight(KEY_LIGHT_COLOUR, KEY_LIGHT_INTENSITY);
  key.position.set(KEY_LIGHT_POSITION.x, KEY_LIGHT_POSITION.y, KEY_LIGHT_POSITION.z);
  key.castShadow = true;
  key.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
  const cam = key.shadow.camera;
  cam.left = -SHADOW_HALF_EXTENT;
  cam.right = SHADOW_HALF_EXTENT;
  cam.top = SHADOW_HALF_EXTENT;
  cam.bottom = -SHADOW_HALF_EXTENT;
  scene.add(key);
}
