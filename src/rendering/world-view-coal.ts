import { Container, Graphics } from 'pixi.js';
import type { GameState } from '../shared/types';
import type { CameraView, WorldContext } from './world-view-types';
import { coalCraneSites } from '../simulation/coal-sites';
import { coalCraneFrame } from './coal-crane-state';
import { coalGround } from './ground-fringe';
import { paintCoalInstallation } from './coal-bunker-drawing';

export function createCoaling(ctx: WorldContext) {
  const site = coalCraneSites(ctx.network)[0];
  const { base, head } = createCoalingLayers(ctx, site);
  let key = '';
  return (s: GameState, view: CameraView) => {
    const { frame, fill, amount } = coalCraneFrame(s, site);
    const next = JSON.stringify([
      frame,
      Math.round(fill * 1000),
      view.scale >= 3,
    ]);
    ctx.element.dataset.coalCrane = frame.phase;
    ctx.element.dataset.coalStock = String(Math.round(amount * 1000) / 1000);
    if (next === key) return false;
    key = next;
    paintCoalInstallation(
      base,
      head,
      frame,
      fill,
      site.restAngle,
      ctx.artwork.coal,
      view.scale >= 3,
    );
    return true;
  };
}

function createCoalingLayers(
  ctx: WorldContext,
  site: ReturnType<typeof coalCraneSites>[number],
) {
  const below = new Container(),
    above = new Container();
  const base = new Graphics(),
    head = new Graphics();
  below.addChild(coalGround(site.restAngle), base);
  above.addChild(head);
  below.position.set(site.ground.x, site.ground.y);
  above.position.copyFrom(below.position);
  const index = ctx.layers.world.getChildIndex(ctx.layers.dynamic);
  ctx.layers.world.addChildAt(below, index);
  ctx.layers.world.addChildAt(above, index + 2);
  return { base, head };
}
