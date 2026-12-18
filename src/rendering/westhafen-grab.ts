import { beltLoads } from './westhafen-conveyor';
import { visibleNear } from './camera-transform';
import { variation } from './bulk-surface';
import { gpuLift } from './gpu/gpu-routing';
import { ModelLayer } from './model-layer';
import { placeAssembly, point, type Part } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { box, surface, tube } from './platform-primitives';
import type { WorldContext, CameraView } from './world-view-types';
import type { Point } from '../shared/types';

const steel = 0x474e49;
type Frame = ReturnType<typeof grabFrame>;
export function grabFrame(time: number, index: number) {
  const clock = time + index * 11;
  const period = 34 + index * 2;
  const cycle = Math.floor(clock / period);
  const t = (clock % period) - variation(cycle * 97 + index) * 6;
  const ramp = (start: number, duration: number) => {
    const f = Math.max(0, Math.min(1, (t - start) / duration));
    return f * f * (3 - 2 * f);
  };
  const target = cycle % 2 === index % 2 ? 6 : 0;
  const travel = ramp(9, 6) - ramp(20, 6);
  const y = -10.5 + (target + 10.5) * travel;
  const z = 10.95 - 6.12 * (ramp(0, 3.8) - ramp(5, 4));
  const open = 1 - ramp(3.6, 1.4) + ramp(15.6, 1.4);
  const pour = Math.max(0, Math.min(1, (t - 15.9) / 1.9));
  return { y, z, open, pour, loaded: t >= 4.65 && t < 16.35 };
}

function jaw(sign: number, open: number) {
  const angle = open * 0.74;
  const at = (x: number, d: number, h: number) =>
    point(
      x,
      sign * (d * Math.cos(angle) + (1.45 - h) * Math.sin(angle)),
      1.45 + d * Math.sin(angle) + (h - 1.45) * Math.cos(angle),
    );
  const edge = (x: number) => [
    at(x, 0, 0),
    at(x, 0.75, 0.22),
    at(x, 1, 1.02),
    at(x, 0, 1.45),
  ];
  const a = edge(-1.28),
    b = edge(1.28);
  const shapes: Part['shapes'] = [
    surface(a, 0x96643b, 'iron'),
    surface(b, 0x96643b, 'iron'),
  ];
  for (let i = 0; i < 2; i++)
    shapes.push(surface([a[i], a[i + 1], b[i + 1], b[i]], steel, 'iron'));
  shapes.push(tube(a[0], b[0], 0.085, 0xabab95, 'iron'));
  return shapes;
}

function spilling(pour: number) {
  const shapes: Part['shapes'] = [];
  if (pour <= 0 || pour >= 1) return shapes;
  for (let i = 0; i < 18; i++) {
    const t = pour * 2 - variation(i) * 0.95;
    if (t < 0 || t > 1) continue;
    shapes.push(
      box(
        variation(i + 33) * 1.7 - 0.98,
        variation(i + 67) * 0.54 - 0.37,
        0.42 - 1.52 * t * t,
        0.25,
        0.24,
        0.25,
        0x252825,
        'coal',
      ),
    );
  }
  return shapes;
}

export function grabParts({ y, z, open, loaded, pour }: Frame): Part[] {
  const shapes: Part['shapes'] = [
    ...jaw(1, open),
    ...jaw(-1, open),
    ...spilling(pour),
    tube(point(-1.42, 0, 1.45), point(1.42, 0, 1.45), 0.15, steel, 'iron'),
    box(-2.35, -1.15, 13 - z, 4.7, 2.3, 0.82, 0xad7240, 'iron'),
  ];
  if (loaded)
    shapes.push(box(-1.1, -0.67, 0.32, 2.2, 1.34, 0.73, 0x252627, 'coal'));
  for (const x of [-1, 1]) {
    shapes.push(
      tube(point(x, 0, 1.45), point(x, 0, 13 - z), 0.053, steel, 'iron'),
    );
    shapes.push(
      tube(
        point(x, -0.85, 13.85 - z),
        point(x, 0.85, 13.85 - z),
        0.32,
        steel,
        'iron',
      ),
    );
  }
  return [{ id: 'grab', origin: point(0, y, z), shapes }];
}

type Loader = { layer: ModelLayer; pivot: Point; key: string };
const fleets = new WeakMap<WorldContext, Loader[]>();

function paint(ctx: WorldContext, layer: ModelLayer, model: Part[]) {
  const parts = placeAssembly({ id: 'loader', parts: model }, {});
  paintAssemblyParts(layer, parts, true, ctx.artwork.coal, true, false);
}

const belts = new WeakMap<WorldContext, Pick<Loader, 'layer' | 'pivot'>>();

export function mountLoaders(
  ctx: WorldContext,
  pivots: Point[],
  height: number,
) {
  function mount(pivot: Point, model: Part[]) {
    const layer = new ModelLayer();
    layer.position.set(pivot.x, pivot.y);
    gpuLift(height, () => paint(ctx, layer, model));
    ctx.layers.world.addChildAt(
      layer,
      ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
    );
    return { layer, pivot, key: '' };
  }
  fleets.set(
    ctx,
    pivots.map((pivot, i) => mount(pivot, grabParts(grabFrame(0, i)))),
  );
  belts.set(ctx, mount(pivots[2], beltLoads()));
}

function moveBelt(ctx: WorldContext, view: CameraView, time: number) {
  const belt = belts.get(ctx);
  if (!belt || !visibleNear(view, ctx.element, belt.pivot, 40)) return false;
  const y = belt.pivot.y + ((time * 1.35) % 2);
  if (belt.layer.position.y === y) return false;
  belt.layer.position.set(belt.pivot.x, y);
  return true;
}

export function animateLoaders(
  ctx: WorldContext,
  view: CameraView,
  time: number,
  reduced: boolean,
) {
  let changed = moveBelt(ctx, view, reduced ? 0 : time);
  fleets.get(ctx)?.forEach((loader, i) => {
    if (!visibleNear(view, ctx.element, loader.pivot, 40)) return;
    const frame = grabFrame(reduced ? 0 : Math.floor(time * 24) / 24, i);
    const key = JSON.stringify(frame);
    if (key === loader.key) return;
    loader.key = key;
    paint(ctx, loader.layer, grabParts(frame));
    changed = true;
  });
  return changed;
}
