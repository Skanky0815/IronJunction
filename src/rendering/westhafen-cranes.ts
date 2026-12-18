import { animateLoaders } from './westhafen-grab';
import { visibleNear } from './camera-transform';
import { cranePortal } from './harbour-crane-model';
import { CRANE_OFFSET, QUAY_LEVEL, quayWorld } from './harbour-quay-model';
import { gpuLift } from './gpu/gpu-routing';
import { ModelLayer } from './model-layer';
import { placeAssembly, type Part } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { craneHead } from './westhafen-wharf';
import type { CameraView, WorldContext } from './world-view-types';
import type { Point, Quay } from '../shared/types';
import type { Container } from './scene';

type Crane = {
  head: ModelLayer;
  pivot: Point;
  angle: number;
  span: number;
  period: number;
  phase: number;
};
const fleet = new WeakMap<WorldContext, Crane[]>();

function layer(ctx: WorldContext, parts: Part[], pivot: Point, angle: number) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const model = new ModelLayer();
  const placed = placeAssembly({ id: 'quay-crane', parts }, {});
  gpuLift(QUAY_LEVEL, () =>
    paintAssemblyParts(model, placed, true, materials, true, false),
  );
  model.position.set(pivot.x, pivot.y);
  model.rotation = angle;
  return model;
}

export function mountCranes(ctx: WorldContext, quay: Quay, parent: Container) {
  const [a, b, c] = quay.cranes;
  const sites = [
    [a, 0, 0.44, 15, 3],
    [66, 2.38, 0.32, 19, 12],
    [b, 0.31, 0.23, 13, 1],
    [136, -2.38, 0.32, 17, 6],
    [c, 0, 0.4, 21, 15],
  ];
  const cranes = sites.map(([x, yaw, span, period, phase], i) => {
    const pivot = quayWorld(quay, { x, y: -CRANE_OFFSET });
    const angle = quay.angle + yaw;
    const base = layer(ctx, cranePortal(), pivot, quay.angle);
    const head = layer(
      ctx,
      craneHead(i !== 2, i % 2 ? 4.8 : 2.2),
      pivot,
      angle,
    );
    parent.addChild(base, head);
    return { head, pivot, angle, span, period, phase };
  });
  fleet.set(ctx, cranes);
  return cranes.length;
}

function fraction(seed: number) {
  let x = Math.imul(seed ^ (seed >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function swivel(crane: Crane, time: number) {
  const t = time + crane.phase;
  const cycle = Math.floor(t / crane.period);
  const seed = cycle + crane.period * 7919;
  const target = (n: number) => (n % 2 ? 1 : -1) * (0.48 + 0.52 * fraction(n));
  const delay = fraction(seed + 83) * (crane.period - 8);
  const duration = 5 + 3 * fraction(seed + 137);
  const u = Math.max(
    0,
    Math.min(1, (t - cycle * crane.period - delay) / duration),
  );
  const blend = u * u * (3 - 2 * u);
  return (
    crane.angle +
    crane.span * (target(seed) * (1 - blend) + target(seed + 1) * blend)
  );
}

export function animateHarbour(
  ctx: WorldContext,
  view: CameraView,
  time: number,
  reduced: boolean,
) {
  const cranes = fleet.get(ctx);
  if (!cranes) return false;
  let changed = animateLoaders(ctx, view, time, reduced);
  for (const crane of cranes) {
    const angle = reduced ? crane.angle : swivel(crane, time);
    if (Math.abs(crane.head.rotation - angle) < 0.00001) continue;
    crane.head.rotation = angle;
    if (visibleNear(view, ctx.element, crane.pivot, 40)) changed = true;
  }
  return changed;
}
