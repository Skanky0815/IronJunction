import { isSymmetricTurnout } from '../simulation/trackwork';
import { lineStop } from './line-motion';
import { gpuLift } from './gpu/gpu-routing';
import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { signalVisible } from './signal-visibility';
import type { GameState, Switch } from '../shared/types';
import type { SignalView } from './signal-visibility';
import type { WorldContext } from './world-view-types';
import { createSwitchLantern } from './switch-lantern-drawing';
import { switchLanternPlacement } from './switch-lantern-placement';
import { lanternMotion, advanceLantern } from './switch-lantern-motion';
import { LANTERN_DURATION } from './switch-lantern-model';

type LanternView = SignalView & {
  reducedMotion: boolean;
};

type Entry = {
  drawable: ReturnType<typeof createSwitchLantern>;
  placement: ReturnType<typeof switchLanternPlacement>;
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
  options: LanternView,
) {
  let scene = scenes.get(ctx);
  if (!scene) {
    scene = new Map();
    scenes.set(ctx, scene);
  }
  const snap = s.paused || options.reducedMotion;
  let changed = false;
  for (const sw of s.network.switches)
    changed = paintSwitch(ctx, scene, sw, dt, options, snap) || changed;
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
  sw: Switch,
  dt: number,
  options: LanternView,
  snap: boolean,
) {
  const e = scene.get(sw.id) ?? createEntry(ctx, scene, sw);
  const p = e.placement;
  const visible = signalVisible(p.ground, 4.5, options),
    changed = e.drawable.root.visible !== visible;
  e.drawable.root.visible = visible;
  const branch = sw.active === sw.branches[1];
  if (
    sw.hand &&
    !ctx.props.current.state.paused &&
    branch !== Boolean(e.motion.target)
  )
    lineStop(branch ? 'handBranch' : 'handStraight', p.ground);
  advanceLantern(e.motion, p.side, branch, dt, snap || !visible);
  if (!visible || e.painted === e.motion.angle) return changed;
  e.drawable.paint(e.motion.angle);
  e.painted = e.motion.angle;
  return true;
}
function createEntry(ctx: WorldContext, scene: Map<string, Entry>, sw: Switch) {
  const p = switchLanternPlacement(ctx.network, sw);
  const drawable = gpuLift(bedHeight(ctx.network, p.ground), () =>
    createSwitchLantern(
      p.side,
      p.yaw,
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
      sw.hand ? p.handSide : false,
      p.slip ? 'slip' : isSymmetricTurnout(ctx.network, sw) ? 'wye' : 'turnout',
    ),
  );
  drawable.root.position.set(p.ground.x, p.ground.y);
  drawable.root.zIndex = p.ground.y;
  const e = {
    drawable,
    placement: p,
    motion: lanternMotion(p.side, sw.active === sw.branches[1]),
    painted: NaN,
  };
  scene.set(sw.id, e);
  ctx.layers.signalLayer.addChild(drawable.root);
  return e;
}
