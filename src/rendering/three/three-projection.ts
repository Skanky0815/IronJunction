import { toWorld } from '../camera-transform';
import type { CameraView } from '../world-view-types';

export const DEPTH_RANGE = 4096;
export const HIDDEN_PROJECTION = [
  1, 0, 0, 1e9, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1,
];

type Viewport = { clientWidth: number; clientHeight: number };

export const viewSlant = (view: CameraView) => {
  const elevation = view.elevation ?? Math.PI / 2;
  return Math.max(0, Math.cos(elevation) / Math.sin(elevation));
};

export function projectionRows(view: CameraView, size: Viewport) {
  const rotation = view.rotation ?? 0,
    squash = view.squash ?? 1,
    s = Math.sin(rotation),
    c = Math.cos(rotation),
    k = viewSlant(view),
    origin = toWorld(view, { x: 0, y: 0 }),
    depth = (origin.x * s + origin.y * c) * k,
    sx = (2 * view.scale) / size.clientWidth,
    sy = (2 * view.scale * squash) / size.clientHeight;
  return [
    [c * sx, -s * sx, 0, (2 * view.tx) / size.clientWidth - 1],
    [-s * sy, -c * sy, k * sy, 1 - (2 * view.ty * squash) / size.clientHeight],
    [-s * k, -c * k, -1, depth].map((v) => v / DEPTH_RANGE),
    [0, 0, 0, 1],
  ].flat();
}

export function projectPoint(
  rows: number[],
  p: { x: number; y: number; z: number },
) {
  const at = (r: number) =>
    rows[r * 4] * p.x +
    rows[r * 4 + 1] * p.y +
    rows[r * 4 + 2] * p.z +
    rows[r * 4 + 3];
  return { x: at(0), y: at(1), z: at(2) };
}
