import { ModelLayer } from './model-layer';
import type { GameState } from '../shared/types';
import { gpuScope, gpuLift } from './gpu/gpu-routing';
import { paintAssemblyParts } from './modular/drawing';
import { turnObject } from './gpu/gpu-turn';
import { stageAnchor, workshopStage } from './workshop-model';
import { stageInUse, workshopSites } from './workshop-site';
import type { WorldContext } from './world-view-types';

export function createWorkshopStage(ctx: WorldContext) {
  const stages = workshopSites(ctx.network).map((site) => mount(ctx, site));
  return (s: GameState) => {
    let changed = false;
    for (const update of stages) changed = update(s) || changed;
    return changed;
  };
}
function mount(
  ctx: WorldContext,
  site: ReturnType<typeof workshopSites>[number],
) {
  const stage = new ModelLayer();
  const materials = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const part = workshopStage(0, undefined, stageAnchor);
  gpuScope(() =>
    gpuLift(site.center.z, () =>
      paintAssemblyParts(stage, [part], true, materials),
    ),
  );
  turnObject(stage, site.angle);
  stage.position.set(site.center.x, site.center.y);
  ctx.layers.world.addChild(stage);
  return (s: GameState) => {
    const visible = !stageInUse(s, site.goal.edgeId);
    if (visible === stage.visible) return false;
    stage.visible = visible;
    return true;
  };
}
