import { Container } from 'pixi.js';
import { createLightGlows } from './gpu/gpu-light-glows';
import { createLightPools } from './gpu/gpu-light-pools';
import { LAMP_HEAD } from './lights/light-sources';
import type { LightTone } from './lights/light-sources';
import { lightSetOf } from './lights/world-lights';
import { point } from './modular/assembly';
import type { WorldContext } from './world-view-types';

const LIFT = 0.04;
export const SIDEWALK = 0.14;
const POOLS = 'light-pools';
const GLOWS = 'light-glows';

function createWorldLights(ctx: WorldContext) {
  const world = ctx.layers.world,
    pools = createLightPools(),
    set = lightSetOf(world),
    fixed = createLightGlows('fixed'),
    moving = createLightGlows('moving'),
    glows = new Container({ label: GLOWS, eventMode: 'none' });
  glows.addChild(fixed.root, moving.root);
  world.addChildAt(pools.root, world.getChildIndex(ctx.layers.labels));
  return {
    pools,
    set,
    update() {
      pools.root.visible = ctx.element.dataset.localLights !== 'field';
      pools.update();
      fixed.show(set.fixed, set.fixed.length);
      moving.show(set.moving());
      if (world.children.at(-1) !== glows) world.addChild(glows);
    },
  };
}

const registry = new WeakMap<Container, ReturnType<typeof createWorldLights>>();

export function lightPools(ctx: WorldContext) {
  const world = ctx.layers.world;
  let lights = registry.get(world);
  if (!lights) {
    lights = createWorldLights(ctx);
    registry.set(world, lights);
  }
  return lights;
}

export function addLightPools(
  ctx: WorldContext,
  sites: { x: number; y: number; z?: number }[],
  tone: LightTone = 'gas',
) {
  const { pools, set } = lightPools(ctx);
  pools.add(sites.map((s) => point(s.x, s.y, (s.z ?? 0) + LIFT)));
  set.add(
    sites.map((s) => ({ x: s.x, y: s.y, z: (s.z ?? 0) + LAMP_HEAD, tone })),
  );
}

export const isLightPools = (c: Container) =>
  c.label === POOLS || c.label === GLOWS;
