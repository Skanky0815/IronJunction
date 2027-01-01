import { createTownLife } from './town-life';
import { createDepotLife } from './depot-life';
import { graze } from './pasture-life';
import { createPlatformLife } from './world-view-platform';
import type { GameState } from '../shared/types';
import type { WorldContext, CameraView } from './world-view-types';
import {
  workplaces,
  workStatus,
  workStock,
  workFrame,
  cycleFrames,
  type Workplace,
} from './work-life';
import { visibleNear } from './camera-transform';
import { ModelLayer } from './model-layer';
import { poseAssembly } from './gpu/gpu-pose';
import { paintAssemblyParts } from './modular/drawing';

function nearby(ctx: WorldContext, place: Workplace) {
  const last: Partial<CameraView> = {};
  let width = 0,
    height = 0,
    visible = false;
  return (v: CameraView) => {
    const el = ctx.element;
    if (
      last.tx !== v.tx ||
      last.ty !== v.ty ||
      last.scale !== v.scale ||
      last.rotation !== v.rotation ||
      last.squash !== v.squash ||
      width !== el.clientWidth ||
      height !== el.clientHeight
    ) {
      Object.assign(last, v);
      width = el.clientWidth;
      height = el.clientHeight;
      visible = visibleNear(v, el, place.focus, place.radius);
    }
    return visible;
  };
}

function workLayer(ctx: WorldContext, place: Workplace) {
  const layer = new ModelLayer();
  layer.position.set(place.focus.x, place.focus.y);
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.dynamic) + 1,
  );
  layer.visible = false;
  return layer;
}

function mount(ctx: WorldContext, place: Workplace) {
  const layer = workLayer(ctx, place);
  const near = nearby(ctx, place);
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const frames = cycleFrames(place);
  let previous = -2,
    lastLevel = -1;
  return (s: GameState, view: CameraView, time: number, reduced: boolean) => {
    const cab = !!ctx.props.current.cabLook;
    const show = cab || near(view);
    const changed = show !== layer.visible;
    layer.visible = show;
    if (!show) return changed;

    const clock = s.paused ? s.time : time;
    const scale = cab ? 0 : view.scale;
    const active = workStatus(s, place) === 'active';
    const next = workFrame(place, active, clock, scale, reduced);
    const level = workStock(s, place);
    if (next === previous && lastLevel === level) return changed;
    lastLevel = level;
    previous = next;
    const parts = frames(next, level);
    if (!poseAssembly(layer, parts, palette))
      paintAssemblyParts(layer, parts, true, palette, true, false);
    return true;
  };
}

export function createWorkLife(ctx: WorldContext) {
  const scenes = workplaces(ctx.network).map((p) => mount(ctx, p));
  const depot = createDepotLife(ctx),
    town = createTownLife(ctx);
  const platform = createPlatformLife(ctx);
  return (s: GameState, view: CameraView, time: number, reduced: boolean) => {
    let changed = platform(s, view, reduced);
    changed = depot(s, view, reduced) || changed;
    changed = town(view, s.paused ? s.time : time, reduced) || changed;
    changed = graze(ctx, view, s.paused ? s.time : time, reduced) || changed;
    for (const scene of scenes)
      changed = scene(s, view, time, reduced) || changed;
    return changed;
  };
}
