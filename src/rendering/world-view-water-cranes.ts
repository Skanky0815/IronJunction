import { waterGround } from './ground-fringe';
import { CRANE_OVERHEAD_PARTS } from './water-crane-model';
import { Container, Graphics } from 'pixi.js';
import type { GameState } from '../shared/types';
import { craneFrame, craneSites } from './water-crane-state';
import type { CraneSite } from './water-crane-state';
import {
  craneParts,
  paintCraneParts,
  paintCraneWater,
} from './water-crane-drawing';
import type { CameraView, WorldContext } from './world-view-types';

function createCrane(site: CraneSite, ctx: WorldContext) {
  const base = new Graphics(),
    head = new Graphics(),
    water = new Graphics();
  const below = new Container({ eventMode: 'none' }),
    above = new Container({ eventMode: 'none' });
  below.addChild(waterGround(), base);
  above.addChild(head, water);
  below.position.set(site.ground.x, site.ground.y);
  above.position.copyFrom(below.position);
  ctx.layers.world.addChildAt(
    below,
    ctx.layers.world.getChildIndex(ctx.layers.dynamic),
  );
  ctx.layers.world.addChildAt(
    above,
    ctx.layers.world.getChildIndex(ctx.layers.dynamic) + 1,
  );
  return { site, base, head, water, below, above, key: '' };
}
function onScreen(site: CraneSite, view: CameraView, ctx: WorldContext) {
  const x = site.ground.x * view.scale + view.tx,
    y = site.ground.y * view.scale + view.ty;
  const margin = 8 * view.scale;
  return (
    x > -margin &&
    y > -margin &&
    x < ctx.element.clientWidth + margin &&
    y < ctx.element.clientHeight + margin
  );
}
type Crane = ReturnType<typeof createCrane>;

function repaintCrane(
  crane: Crane,
  frame: ReturnType<typeof craneFrame>,
  detailed: boolean,
) {
  const parts = craneParts(frame);
  paintCraneParts(
    crane.base,
    parts.filter((p) => !CRANE_OVERHEAD_PARTS.includes(p.id)),
    detailed,
  );
  paintCraneParts(
    crane.head,
    parts.filter((p) => CRANE_OVERHEAD_PARTS.includes(p.id)),
    detailed,
  );
  paintCraneWater(crane.water, parts, frame);
}

export function createWaterCranes(ctx: WorldContext) {
  const cranes = craneSites(ctx.network).map((site) => createCrane(site, ctx));
  return (s: GameState, view: CameraView) => {
    const phases: string[] = [];
    let changed = false;
    for (const crane of cranes) {
      const frame = craneFrame(s, crane.site),
        detailed = view.scale >= 3;
      const visible = onScreen(crane.site, view, ctx);
      if (crane.below.visible !== visible) changed = true;
      crane.below.visible = visible;
      crane.above.visible = visible;
      phases.push(`${crane.site.id}:${frame.phase}`);
      const key = JSON.stringify([frame, detailed]);
      if (!visible || key === crane.key) continue;
      crane.key = key;
      changed = true;
      repaintCrane(crane, frame, detailed);
    }
    ctx.element.dataset.waterCranes = phases.join(',');
    return changed;
  };
}
