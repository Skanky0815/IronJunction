import { groundLevel } from '../simulation/track-height';
import { cacheFlat, gpuLift } from './gpu/gpu-routing';
import { Container } from './scene';
import { createSignalBox } from './signal-box-drawing';
import { signalBoxPlacement } from './signal-box-placement';
import type { Interlocking } from '../shared/types';
import type { WorldContext } from './world-view-types';

export function drawWorldSignalBox(ctx: WorldContext, box: Interlocking) {
  const p = signalBoxPlacement(box);
  if (!p) return false;
  const building = gpuLift(groundLevel(ctx.network, p), () =>
    createSignalBox(
      p.variant,
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
      p.angle,
      box.id,
      false,
    ),
  );
  building.position.set(p.x, p.y);
  cacheFlat(building);
  signalBoxLayer(ctx).addChild(building);
  ctx.element.dataset.signalBoxBuildings = ctx.network.interlockings
    .filter((b) => signalBoxPlacement(b))
    .map((b) => `${b.id}:${signalBoxPlacement(b)!.variant}`)
    .join(',');
  return true;
}

function signalBoxLayer(ctx: WorldContext): Container {
  const existing = ctx.layers.world.children.find(
    (c) => c.label === 'signal-box-buildings',
  );
  if (existing) return existing as Container;
  const layer = new Container({
    label: 'signal-box-buildings',
  });
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  return layer;
}
