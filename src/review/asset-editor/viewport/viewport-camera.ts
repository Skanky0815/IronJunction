import { OrthographicCamera, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Bounds } from '../editor-geometry';

export type ViewName = 'left' | 'right' | 'top' | 'bottom' | 'free';
export const VIEWS: { id: ViewName; label: string; key: string }[] = [
  { id: 'left', label: 'Links', key: '1' },
  { id: 'right', label: 'Rechts', key: '2' },
  { id: 'top', label: 'Oben', key: '3' },
  { id: 'bottom', label: 'Unten', key: '4' },
];
const DIRECTIONS: Record<ViewName, Vector3> = {
  left: new Vector3(0, -1, 0),
  right: new Vector3(0, 1, 0),
  top: new Vector3(0, -0.0001, 1),
  bottom: new Vector3(0, -0.0001, -1),
  free: new Vector3(0.9, -1.2, 0.75),
};

export function createCamera(dom: HTMLElement) {
  const camera = new OrthographicCamera(-1, 1, 1, -1, -200, 200);
  camera.up.set(0, 0, 1);
  const controls = new OrbitControls(camera, dom);
  controls.enableDamping = false;
  controls.screenSpacePanning = true;
  return { camera, controls };
}

export function fitCamera(
  camera: OrthographicCamera,
  controls: OrbitControls,
  bounds: Bounds,
  view: ViewName,
  aspect: number,
) {
  const centre = new Vector3(
    (bounds.min.x + bounds.max.x) / 2,
    (bounds.min.y + bounds.max.y) / 2,
    (bounds.min.z + bounds.max.z) / 2,
  );
  const size = Math.max(
    bounds.max.x - bounds.min.x,
    bounds.max.y - bounds.min.y,
    bounds.max.z - bounds.min.z,
  );
  const half = (size / 2) * 1.15;
  camera.left = -half * aspect;
  camera.right = half * aspect;
  camera.top = half;
  camera.bottom = -half;
  camera.zoom = 1;
  camera.position
    .copy(centre)
    .addScaledVector(DIRECTIONS[view].clone().normalize(), 50);
  controls.target.copy(centre);
  camera.updateProjectionMatrix();
  controls.update();
}

export function resizeCamera(camera: OrthographicCamera, aspect: number) {
  const half = (camera.top - camera.bottom) / 2;
  camera.left = -half * aspect;
  camera.right = half * aspect;
  camera.updateProjectionMatrix();
}

export const cameraSide = (camera: OrthographicCamera) =>
  Math.sign(camera.position.y) || -1;
