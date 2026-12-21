import { groundLevel } from '../simulation/track-height';
import { cacheFlat, gpuLift } from './gpu/gpu-routing';
import { Container } from './scene';
import { createSignalBox } from './signal-box-drawing';
import { createBlockPost } from './block-post-drawing';
import { interlockingBuildingPlacement } from './interlocking-building-placement';
import type { Interlocking } from '../shared/types';
import type { WorldContext } from './world-view-types';

type Placement = ReturnType<typeof interlockingBuildingPlacement>;

function drawBuilding(ctx: WorldContext, id: string, p: Placement) {
  const palette = { ...ctx.artwork.coal, ...ctx.artwork.platform };
  const building = gpuLift(groundLevel(ctx.network, p), () =>
    p.kind === 'block-post'
      ? createBlockPost(p.variant, palette, p.angle, id, false)
      : createSignalBox(p.variant, palette, p.angle, id, false),
  );
  building.position.set(p.x, p.y);
  cacheFlat(building);
  buildingLayer(ctx, p.kind + '-buildings').addChild(building);
}

export function drawInterlockingBuildings(ctx: WorldContext) {
  const signals: string[] = [],
    posts: string[] = [];
  for (const box of ctx.network.interlockings) {
    const p = interlockingBuildingPlacement(ctx.network, box);
    drawBuilding(ctx, box.id, p);
    const group = p.kind === 'block-post' ? posts : signals;
    group.push(box.id + ':' + p.variant);
  }
  ctx.element.dataset.signalBoxBuildings = signals.join(',');
  ctx.element.dataset.blockPostBuildings = posts.join(',');
}

function drawKind(
  ctx: WorldContext,
  box: Interlocking,
  kind: Placement['kind'],
) {
  const p = interlockingBuildingPlacement(ctx.network, box);
  if (p.kind !== kind) return false;
  drawBuilding(ctx, box.id, p);
  return true;
}
export const drawWorldSignalBox = (ctx: WorldContext, box: Interlocking) =>
  drawKind(ctx, box, 'signal-box');
export const drawWorldBlockPost = (ctx: WorldContext, box: Interlocking) =>
  drawKind(ctx, box, 'block-post');

function buildingLayer(ctx: WorldContext, label: string): Container {
  const existing = ctx.layers.world.children.find((c) => c.label === label);
  if (existing) return existing as Container;
  const layer = new Container({
    label,
  });
  ctx.layers.world.addChildAt(
    layer,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  return layer;
}
