import type { CoalCraneSite } from '../simulation/coal-sites';
import { gpuLift } from './gpu/gpu-routing';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { GameState } from '../shared/types';
import type { CameraView, WorldContext } from './world-view-types';
import { coalCraneSites } from '../simulation/coal-sites';
import { coalCraneFrame } from './coal-crane-state';
import { paintCoalInstallation } from './coal-bunker-drawing';
import { coalingBounds, coalingOnScreen } from './coaling-visibility';

export function createCoaling(ctx: WorldContext) {
  const sites = coalCraneSites(ctx.network);
  const cranes = sites.map((site, i) =>
    createCrane(ctx, site, sites.length === 1 ? '' : String(i)),
  );
  return (s: GameState, view: CameraView) => {
    let changed = false;
    for (const update of cranes) changed = update(s, view) || changed;
    return changed;
  };
}
function createCrane(
  ctx: WorldContext,
  site: CoalCraneSite,
  keySuffix: string,
) {
  const layers = createCoalingLayers(ctx, site);
  const bounds = coalingBounds(site.ground, site.restAngle);
  let key = '';
  return (s: GameState, view: CameraView) => {
    const { frame, fill, amount } = coalCraneFrame(s, site);
    const detailed = !!ctx.props.current.cabLook || view.scale >= 3;
    const next = JSON.stringify([frame, Math.round(fill * 1000), detailed]);
    ctx.element.dataset['coalCrane' + keySuffix] = frame.phase;
    ctx.element.dataset['coalStock' + keySuffix] = String(
      Math.round(amount * 1000) / 1000,
    );
    const visible =
      !!ctx.props.current.cabLook || coalingOnScreen(bounds, view, ctx.element);
    const changed = layers.below.visible !== visible;
    layers.below.visible = layers.above.visible = visible;
    if (!visible || next === key) return changed;
    key = next;
    gpuLift(site.z ?? 0, () =>
      repaintCoaling(layers, frame, fill, site, ctx, detailed),
    );
    return true;
  };
}

function repaintCoaling(
  layers: ReturnType<typeof createCoalingLayers>,
  frame: ReturnType<typeof coalCraneFrame>['frame'],
  fill: number,
  site: CoalCraneSite,
  ctx: WorldContext,
  detailed: boolean,
) {
  paintCoalInstallation(
    layers.base,
    layers.head,
    frame,
    fill,
    site.restAngle,
    ctx.artwork.coal,
    detailed,
    site.bunkerOffset,
  );
}

function createCoalingLayers(
  ctx: WorldContext,
  site: ReturnType<typeof coalCraneSites>[number],
) {
  const below = new Container(),
    above = new Container();
  const base = new ModelLayer(),
    head = new ModelLayer();
  below.addChild(base);
  above.addChild(head);
  below.position.set(site.ground.x, site.ground.y);
  above.position.copyFrom(below.position);
  const index = ctx.layers.world.getChildIndex(ctx.layers.dynamic);
  ctx.layers.world.addChildAt(below, index);
  ctx.layers.world.addChildAt(above, index + 2);
  return { base, head, below, above };
}
