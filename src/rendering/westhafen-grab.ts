import { loadingTarget } from './harbour-operations';
import type { StockSource } from '../levels/stock-displays';
import { sourceLevel, STOCK_STEPS } from './stock-levels';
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
function grabClock(time: number, index: number) {
  const clock = time + index * 11;
  const period = 34 + index * 2;
  const cycle = Math.floor(clock / period);
  const t = (clock % period) - variation(cycle * 97 + index) * 6;
  return { cycle, t };
}
export function grabFrame(time: number, index: number, share = 1, target = 0) {
  if (share <= 0)
    return { y: -10.5, z: 10.95, open: 1, pour: 0, loaded: false };
  const { t } = grabClock(time, index);
  const ramp = (start: number, duration: number) => {
    const f = Math.max(0, Math.min(1, (t - start) / duration));
    return f * f * (3 - 2 * f);
  };

  const travel = ramp(9, 6) - ramp(20, 6);
  const y = -10.5 + (target + 10.5) * travel;
  const z = 10.95 - (6.12 + 4.98 * (1 - share)) * (ramp(0, 3.8) - ramp(5, 4));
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

function stream(y: number, pour: number) {
  const shapes: Part['shapes'] = [];
  if (pour <= 0 || pour >= 1) return shapes;
  for (let i = 0; i < 32; i++) {
    const u = pour * 1.9 - variation(i + 94) * 0.9;
    if (u < 0 || u > 1) continue;
    shapes.push(
      box(
        variation(i) * 0.56 - 0.39,
        y + variation(i + 67) * 0.56 - 0.39,
        6.72 - 4.45 * u * u,
        0.2,
        0.19,
        0.23,
        0x262724,
        'coal',
      ),
    );
  }
  return shapes;
}
function suspension(z: number) {
  const shapes: Part['shapes'] = [];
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
  return shapes;
}
export function grabParts(
  { y, z, open, loaded, pour }: Frame,
  flow = 0,
): Part[] {
  const shapes: Part['shapes'] = [
    ...jaw(1, open),
    ...jaw(-1, open),
    ...spilling(pour),
    tube(point(-1.42, 0, 1.45), point(1.42, 0, 1.45), 0.15, steel, 'iron'),
    box(-2.35, -1.15, 13 - z, 4.7, 2.3, 0.82, 0xad7240, 'iron'),
  ];
  if (loaded)
    shapes.push(box(-1.1, -0.67, 0.32, 2.2, 1.34, 0.73, 0x252627, 'coal'));
  shapes.push(...suspension(z));
  const model = [{ id: 'grab', origin: point(0, y, z), shapes }];
  if (flow > 0 && flow < 1)
    model.push({ id: 'discharge', origin: point(), shapes: stream(y, flow) });
  return model;
}

export type LoaderSite = Point & {
  z: number;
  angle: number;
  source: StockSource;
  kind: 'coalFrame' | 'conveyor';
};
type Loader = {
  layer: ModelLayer;
  pivot: LoaderSite;
  key: string;
  index: number;
};
const fleets = new WeakMap<WorldContext, Loader[]>();

function paint(ctx: WorldContext, loader: Loader, model: Part[]) {
  const { pivot, layer } = loader;
  const parts = placeAssembly({ id: 'loader', parts: model }, {});
  gpuLift(pivot.z, () =>
    paintAssemblyParts(layer, parts, true, ctx.artwork.coal, true, false),
  );
}

export function mountLoaders(ctx: WorldContext, sites: LoaderSite[]) {
  let grab = 0;
  const fleet = sites.map((pivot) => {
    const layer = new ModelLayer();
    layer.position.set(pivot.x, pivot.y);
    layer.rotation = pivot.angle;
    const index = pivot.kind === 'coalFrame' ? grab++ : 0;
    const loader = { layer, pivot, index, key: '' };
    paint(
      ctx,
      loader,
      pivot.kind === 'conveyor'
        ? beltLoads()
        : grabParts(grabFrame(0, index, 0)),
    );
    layer.visible = pivot.kind !== 'conveyor';
    ctx.layers.world.addChildAt(
      layer,
      ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
    );
    return loader;
  });
  fleets.set(ctx, fleet);
}

export function beltPosition(pivot: Point & { angle: number }, time: number) {
  const travel = (time * 1.35) % 2;
  return {
    x: pivot.x - Math.sin(pivot.angle) * travel,
    y: pivot.y + Math.cos(pivot.angle) * travel,
  };
}
function moveBelt({ layer, pivot }: Loader, time: number, active: boolean) {
  const changed = layer.visible !== active;
  layer.visible = active;
  if (!active) return changed;
  const { x, y } = beltPosition(pivot, time);
  if (layer.position.x === x && layer.position.y === y) return changed;
  layer.position.set(x, y);
  return true;
}

function moveGrab(
  ctx: WorldContext,
  loader: Loader,
  time: number,
  enabled: boolean,
) {
  const { index, pivot } = loader;
  const s = ctx.props.current.state;
  const { cycle, t } = grabClock(time, index);
  const target = enabled ? loadingTarget(s, pivot, cycle) : undefined;
  const share =
    target === undefined ? 0 : sourceLevel(s, pivot.source) / STOCK_STEPS;
  const frame = grabFrame(time, index, share, target);
  const flow = share > 0 ? (t - 16.5) / 3 : 0;
  const key = [
    frame.y,
    frame.z,
    frame.open,
    frame.loaded,
    frame.pour,
    flow > 0 && flow < 1 ? flow : 0,
  ].join('/');
  if (loader.key === key) return false;
  loader.key = key;
  paint(ctx, loader, grabParts(frame, flow));
  return true;
}
export function animateLoaders(
  ctx: WorldContext,
  view: CameraView,
  time: number,
  reduced: boolean,
) {
  let changed = false;
  const s = ctx.props.current.state;
  const enabled = !reduced && view.scale >= 3;
  for (const loader of fleets.get(ctx) ?? []) {
    const { pivot } = loader;
    if (
      !ctx.props.current.cabLook &&
      !visibleNear(view, ctx.element, pivot, 40)
    )
      continue;
    if (pivot.kind === 'conveyor') {
      const active =
        enabled &&
        s.economy.industries.find((i) => i.id === pivot.source.site)?.recipes[0]
          ?.status === 'active';
      if (moveBelt(loader, time, active)) changed = true;
    } else if (moveGrab(ctx, loader, time, enabled)) changed = true;
  }
  return changed;
}
