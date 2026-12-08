import { DirectionalLight, Vector3 } from 'three';
import { SHADOW_MAP_SIZE } from './shadow-fit';
import type { ShadowFit } from './shadow-fit';

const UP = new Vector3(0, 0, 1);
const SOFTNESS = 1.6;

export function createSun() {
  const sun = new DirectionalLight(0xffffff, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
  sun.shadow.radius = SOFTNESS;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.up.copy(UP);
  sun.up.copy(UP);
  sun.matrixAutoUpdate = false;
  sun.target.matrixAutoUpdate = false;
  return sun;
}

export function aimSun(sun: DirectionalLight, fit: ShadowFit) {
  const { center, direction, half } = fit,
    camera = sun.shadow.camera;
  sun.target.position.set(center.x, center.y, center.z);
  sun.position
    .copy(sun.target.position)
    .addScaledVector(direction as Vector3, fit.distance);
  sun.updateMatrix();
  sun.target.updateMatrix();
  sun.matrixWorld.copy(sun.matrix);
  sun.target.matrixWorld.copy(sun.target.matrix);
  sun.shadow.bias = fit.bias;
  sun.shadow.normalBias = fit.normalBias;
  if (camera.right === half && camera.far === fit.far) return;
  camera.left = camera.bottom = -half;
  camera.right = camera.top = half;
  camera.far = fit.far;
  camera.updateProjectionMatrix();
}
