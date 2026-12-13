import { ModelLayer } from './model-layer';
import type { GameState } from '../shared/types';
import { gpuScope, gpuLift } from './gpu/gpu-routing';
import { paintAssemblyParts } from './modular/drawing';
import { turnObject } from './gpu/gpu-turn';
import { stageAnchor, workshopStage } from './workshop-model';
import { stageInUse, workshopSite } from './workshop-site';
import type { WorldContext } from './world-view-types';

export function createWorkshopStage(ctx: WorldContext) {
  const site = workshopSite(ctx.network);
  if (!site) return () => false;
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
    const visible = !stageInUse(s);
    if (visible === stage.visible) return false;
    stage.visible = visible;
    return true;
  };
}
