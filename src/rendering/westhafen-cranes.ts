import { setVehicleHeight } from './vehicle-height';
import type { QuayCrane } from '../levels/quay';
import { networkLevel } from '../levels/catalog';
import { animateLoaders } from './westhafen-grab';
import { visibleNear } from './camera-transform';
import {
  cranePortal,
  craneHouse,
  craneJib,
  craneHoist,
  craneTip,
} from './harbour-crane-model';
import { CRANE_OFFSET, QUAY_LEVEL, quayWorld } from './harbour-quay-model';
import { gpuLift } from './gpu/gpu-routing';
import { ModelLayer } from './model-layer';
import { placeAssembly, point, type Part } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import { craneHead, slingParts } from './westhafen-wharf';
import { phase } from './forwarding-life';
import type { CameraView, WorldContext } from './world-view-types';
import type { Point, Quay } from '../shared/types';
import type { Container } from './scene';

type Crane = {
  head: ModelLayer;
  hook: ModelLayer;
  load: ModelLayer;
  pivot: Point;
  angle: number;
  sign: number;
  offset: number;
  height: number;
};
const fleet = new WeakMap<WorldContext, { site?: string; cranes: Crane[] }>();
const boom = [...craneHouse(), ...craneJib(null)];
const reach = craneTip().y;
const shore = Math.acos((CRANE_OFFSET - 2.62) / reach);

function paint(ctx: WorldContext, model: ModelLayer, parts: Part[]) {
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const placed = placeAssembly({ id: 'quay-crane', parts }, {});
  gpuLift(QUAY_LEVEL, () =>
    paintAssemblyParts(model, placed, true, materials, true, false),
  );
}
function layer(ctx: WorldContext, parts: Part[], pivot: Point, angle: number) {
  const model = new ModelLayer();
  paint(ctx, model, parts);
  model.position.set(pivot.x, pivot.y);
  model.rotation = angle;
  return model;
}
function movingHead(
  ctx: WorldContext,
  pivot: Point,
  angle: number,
  sign: number,
  offset: number,
) {
  const head = layer(ctx, boom, pivot, angle);
  const hook = new ModelLayer();
  const load = new ModelLayer();
  paint(ctx, load, slingParts());
  load.position.set(0, reach);
  load.visible = false;
  head.addChild(hook, load);
  const crane = { head, hook, load, pivot, angle, sign, offset, height: 0 };
  liftHook(ctx, crane, 6.6);
  return crane;
}
export function mountCranes(
  ctx: WorldContext,
  quay: Quay,
  parent: Container,
  sites: readonly QuayCrane[],
) {
  const display = networkLevel(ctx.network)?.stockDisplays.find(
    (d) => d.id === 'quay',
  );
  const cranes: Crane[] = [];
  for (const site of sites) {
    const pivot = quayWorld(quay, { x: site.distance, y: -CRANE_OFFSET });
    parent.addChild(layer(ctx, cranePortal(), pivot, quay.angle));
    if (site.loaded && site.yaw === 0) {
      const sign = site.distance < quay.length / 2 ? -1 : 1;
      const crane = movingHead(ctx, pivot, quay.angle, sign, site.phase);
      cranes.push(crane);
      parent.addChild(crane.head);
    } else
      parent.addChild(
        layer(ctx, craneHead(false, site.height), pivot, quay.angle + site.yaw),
      );
  }
  fleet.set(ctx, { site: display?.sources[0]?.site, cranes });
  return sites.length;
}
export function dockFrame(time: number, active: boolean) {
  const t = active ? time % 36 : 0;
  const swing = phase(t, 7, 15) - phase(t, 22, 32);
  const pick = phase(t, 0, 3) - phase(t, 4, 7);
  const drop = phase(t, 15, 18) - phase(t, 19, 22);
  return {
    yaw: shore * swing,
    height: 6.6 - 6.13 * pick - 4.4 * drop,
    loaded: t >= 3.5 && t < 18.5,
  };
}
function liftHook(ctx: WorldContext, crane: Crane, height: number) {
  crane.height = height;
  paint(ctx, crane.hook, [
    { id: 'hoist', origin: point(), shapes: craneHoist(height) },
  ]);
}
function swingCrane(
  ctx: WorldContext,
  crane: Crane,
  time: number,
  active: boolean,
) {
  const frame = dockFrame(time + crane.offset, active);
  const angle = crane.angle + crane.sign * frame.yaw;
  const height = Math.round(frame.height * 24) / 24;
  const changed =
    crane.head.rotation !== angle ||
    crane.height !== height ||
    crane.load.visible !== frame.loaded;
  if (!changed) return false;
  crane.head.rotation = angle;
  if (frame.loaded && (!crane.load.visible || height !== crane.height))
    setVehicleHeight(crane.load, height - 0.5);
  if (height !== crane.height) liftHook(ctx, crane, height);
  crane.load.visible = frame.loaded;
  return true;
}
export function animateHarbour(
  ctx: WorldContext,
  view: CameraView,
  time: number,
  reduced: boolean,
) {
  const group = fleet.get(ctx);
  const s = ctx.props.current.state;
  const clock = s.paused ? s.time : Math.floor(time * 16) / 16;
  let changed = animateLoaders(ctx, view, clock, reduced);
  if (!group) return changed;
  const active =
    !reduced &&
    view.scale >= 3 &&
    s.economy.industries.find((i) => i.id === group.site)?.recipes[0]
      ?.status === 'active';
  for (const crane of group.cranes) {
    if (
      !ctx.props.current.cabLook &&
      !visibleNear(view, ctx.element, crane.pivot, 40)
    )
      continue;
    if (swingCrane(ctx, crane, clock, active)) changed = true;
  }
  return changed;
}
