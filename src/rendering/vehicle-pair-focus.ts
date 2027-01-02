import { turnView } from './world-view-rotation';
import type { VehiclePose } from './vehicle-layout';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';
export function focusPair(
  ctx: WorldContext,
  camera: Camera,
  [a, b]: VehiclePose[],
  freight = false,
  width = freight ? 20 : 18,
) {
  const t = freight ? 0.5 : 0.6;
  const center = { x: a.x * (1 - t) + b.x * t, y: a.y * (1 - t) + b.y * t };
  const heading = Math.atan2(a.y - b.y, a.x - b.x);
  const rear = new URLSearchParams(location.search).has('heck');
  camera.focus(center, Math.min(48, (ctx.element.clientWidth - 70) / width));
  turnView(
    ctx,
    camera,
    (rear ? Math.PI : 0) + (freight ? 0.19 : 0.34) - heading,
    center,
    0.255,
  );
}

export const pairWidths = new Map([
  ['el-d3', 26],
  ['el-talbot', 25],
  ['land-wagen', 16],
  ['old-wagen', 38],
  ['old-salon', 29],
  ['old-post', 40],
  ['speisewagen', 48],
  ['ciwl', 67],
  ['old-sonderzug', 44],
  ['el-ab3', 29],
  ['el-schnellzug', 37],
]);
