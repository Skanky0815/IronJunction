import { groundLevel } from '../simulation/track-height';
import { gpuLift } from './gpu/gpu-routing';
import { visibleNear } from './camera-transform';
import { CRANE_OVERHEAD_PARTS } from './water-crane-model';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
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
  const base = new ModelLayer(),
    head = new ModelLayer(),
    water = new ModelLayer();
  const below = new Container(),
    above = new Container();
  below.addChild(base);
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
  return visibleNear(view, ctx.element, site.ground, 8);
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
      gpuLift(groundLevel(ctx.network, crane.site.ground), () =>
        repaintCrane(crane, frame, detailed),
      );
    }
    ctx.element.dataset.waterCranes = phases.join(',');
    return changed;
  };
}
