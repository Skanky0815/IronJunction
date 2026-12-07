import type { Container } from 'pixi.js';
import { createLightPools } from './gpu/gpu-light-pools';
import { point } from './modular/assembly';
import type { WorldContext } from './world-view-types';

const registry = new WeakMap<Container, ReturnType<typeof createLightPools>>();
const LIFT = 0.04;
export const SIDEWALK = 0.14;

export function lightPools(ctx: WorldContext) {
  const world = ctx.layers.world;
  let pools = registry.get(world);
  if (!pools) {
    pools = createLightPools();
    registry.set(world, pools);
    world.addChildAt(pools.root, world.getChildIndex(ctx.layers.labels));
  }
  return pools;
}

export function addLightPools(
  ctx: WorldContext,
  sites: { x: number; y: number; z?: number }[],
) {
  lightPools(ctx).add(sites.map((s) => point(s.x, s.y, (s.z ?? 0) + LIFT)));
}

export const isLightPools = (c: Container) => c.label === 'light-pools';
