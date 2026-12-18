import { setVehicleHeight } from './vehicle-height';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { gpuActive } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';
import type { DisplayPool } from './display-pool';
import type { FrameDraw } from './world-view-overlays';
import { couplingPlacements } from './coupling-placement';
import type { CouplingPlacement } from './coupling-placement';
import { couplingStrokePart, screwCouplingPart } from './screw-coupling-model';
import { placeTailParts } from './tail-signal-model';
import { paintAssemblyParts } from './modular/drawing';

const STROKE_SCALE = 3;
const DETAIL_SCALE = 16;

export function drawCouplings(frame: FrameDraw, pool: DisplayPool<Container>) {
  pool.layer.visible = frame.scale >= STROKE_SCALE;
  if (!pool.layer.visible) return;
  const detail = frame.scale >= DETAIL_SCALE;
  const marks = couplingPlacements(frame.s);
  for (const mark of marks) {
    const item = placeCoupling(mark, pool, detail);
    if (frame.s.network.levels?.length)
      setVehicleHeight(item, mark.height ?? 0);
  }
  pool.sweep();
  frame.element.dataset.raisedCouplings = marks
    .filter((m) => m.pose === 'raised')
    .map((m) => m.id)
    .join(',');
}

function placeCoupling(
  mark: CouplingPlacement,
  pool: DisplayPool<Container>,
  detail: boolean,
) {
  const gpu = gpuActive(),
    yaw = gpu ? 0 : Math.round((mark.yaw * 180) / Math.PI) * (Math.PI / 180);
  const key = `${mark.pose}/${detail}/${gpu ? 'gpu' : yaw}`;
  const object = pool.take(mark.id, key, () =>
    couplingDrawing(mark, yaw, detail),
  );
  object.position.set(mark.x, mark.y);
  if (gpu) turnObject(object, mark.yaw);
  return object;
}

function couplingDrawing(
  mark: CouplingPlacement,
  yaw: number,
  detail: boolean,
) {
  const root = new Container({ label: `coupling:${mark.id}` });
  const g = new ModelLayer();
  const parts = placeTailParts(
    [(detail ? screwCouplingPart : couplingStrokePart)(mark.pose)],
    yaw,
  );
  paintAssemblyParts(g, parts, true, {}, true, false);
  root.addChild(g);
  return root;
}
