import { gpuLift } from './gpu/gpu-routing';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { visibleNear } from './camera-transform';
import type { GameState, Switch } from '../shared/types';
import type { CameraView, WorldContext } from './world-view-types';
import { createSwitchLantern } from './switch-lantern-drawing';
import { switchLanternPlacement } from './switch-lantern-placement';
import { lanternMotion, advanceLantern } from './switch-lantern-motion';
import { LANTERN_DURATION } from './switch-lantern-model';

type Entry = {
  drawable: ReturnType<typeof createSwitchLantern>;
  motion: ReturnType<typeof lanternMotion>;
  painted: number;
};
const scenes = new WeakMap<WorldContext, Map<string, Entry>>();
export const switchLanternVisualAngle = (ctx: WorldContext, id: string) =>
  scenes.get(ctx)?.get(id)?.motion.angle;
export function drawWorldSwitchLanterns(
  ctx: WorldContext,
  s: GameState,
  dt: number,
  view: CameraView,
) {
  let scene = scenes.get(ctx);
  if (!scene) {
    scene = new Map();
    scenes.set(ctx, scene);
  }
  let changed = false;
  for (const sw of s.network.switches)
    changed = paintSwitch(ctx, scene, s, sw, dt, view) || changed;
  ctx.element.dataset.switchLanterns = [...scene]
    .map(
      ([id, e]) =>
        `${id}:${e.motion.target ? 'branch' : 'straight'}:${e.motion.elapsed < LANTERN_DURATION ? 'moving' : 'settled'}`,
    )
    .join(',');
  return changed;
}
function paintSwitch(
  ctx: WorldContext,
  scene: Map<string, Entry>,
  s: GameState,
  sw: Switch,
  dt: number,
  view: CameraView,
) {
  const p = switchLanternPlacement(s.network, sw);
  const e = entry(ctx, scene, sw.id, p, sw.hand ? p.handSide : false);
  e.drawable.root.position.set(p.ground.x, p.ground.y);
  e.drawable.root.zIndex = p.ground.y;
  const visible = onScreen(p.ground, ctx, view),
    changed = e.drawable.root.visible !== visible;
  e.drawable.root.visible = visible;
  advanceLantern(
    e.motion,
    p.side,
    p.branch,
    dt,
    s.paused ||
      !visible ||
      matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  if (!visible || e.painted === e.motion.angle) return changed;
  e.drawable.paint(e.motion.angle);
  e.painted = e.motion.angle;
  return true;
}
function entry(
  ctx: WorldContext,
  scene: Map<string, Entry>,
  id: string,
  p: ReturnType<typeof switchLanternPlacement>,
  hand: false | 1 | -1,
) {
  let e = scene.get(id);
  if (!e) {
    e = {
      drawable: gpuLift(bedHeight(ctx.network, p.ground), () =>
        createSwitchLantern(
          p.side,
          p.yaw,
          { ...ctx.artwork.coal, ...ctx.artwork.platform },
          hand,
          p.slip,
        ),
      ),
      motion: lanternMotion(p.side, p.branch),
      painted: NaN,
    };
    scene.set(id, e);
    ctx.layers.signalLayer.addChild(e.drawable.root);
  }
  return e;
}
function onScreen(
  p: { x: number; y: number },
  ctx: WorldContext,
  v: CameraView,
) {
  return visibleNear(v, ctx.element, p, 4.5);
}
