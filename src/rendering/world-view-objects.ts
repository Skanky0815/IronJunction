import { mountLoaders, type LoaderSite } from './westhafen-grab';
import { networkLevel } from '../levels/catalog';
import type { LevelObject } from '../levels/objects';
import { quarryBuilding } from './quarry-placement';
import { drawRamp } from './loading-ramp';
import { drawGoodsShed } from './world-view-worker-houses';
import { drawWorldQuarry } from './world-view-quarry';
import { drawWorldSawmill } from './world-view-sawmill';
import { createGpuStation } from './gpu/gpu-station';
import { drawStructure } from './scenery-models';
import { sceneryEnabled } from './scene-mode';
import { loaderSite, resolveLocation, levelObjects } from './object-placement';
import { gpuLift } from './gpu/gpu-routing';
import type { WorldContext } from './world-view-types';

function reception(
  ctx: WorldContext,
  obj: Extract<LevelObject, { kind: 'station' }>,
  title: string,
) {
  const site = resolveLocation(ctx.network, obj.site);
  if (!site) return;
  const { size, porch = false } = obj;
  const { x, y, z, angle } = site;
  const building = gpuLift(z, () => {
    const model = createGpuStation(
      size,
      { ...ctx.artwork.coal, ...ctx.artwork.platform },
      { porch },
      title.toUpperCase(),
    );
    model.place(x, y, angle);
    return model.root;
  });
  building.position.set(x, y);
  ctx.layers.world.addChildAt(
    building,
    ctx.layers.world.getChildIndex(ctx.layers.rails) + 1,
  );
  ctx.element.dataset.stationBuilding = size;
  ctx.element.dataset.stationPorch = String(porch);
}

export function drawStationObjects(ctx: WorldContext) {
  const level = networkLevel(ctx.network);
  if (!level) return;
  for (const obj of level.map.objects) {
    if (obj.kind === 'station') reception(ctx, obj, level.station.name);
    if (obj.kind === 'ramp') drawRamp(ctx, obj);
  }
}

export function drawFacilities(ctx: WorldContext) {
  const n = ctx.network;
  const plan = levelObjects(n);
  const loaders: LoaderSite[] = [];
  for (const obj of plan) {
    if (obj.kind === 'quarry') {
      const site = quarryBuilding(n, obj.building);
      if (site) drawWorldQuarry(ctx, site);
    }
    if (!('site' in obj) || obj.kind === 'station') continue;
    const { z, ...location } = obj.site;
    const p = resolveLocation(n, location);
    if (!p) continue;
    if (obj.kind === 'structure') {
      if (obj.scenery && !sceneryEnabled()) continue;
      const height = drawStructure(ctx, obj, p, p.angle, z);
      const loader = loaderSite(n, obj, { ...p, z: height });
      if (loader) loaders.push(loader);
    } else if (typeof z !== 'string' && 'building' in obj) {
      if (obj.kind === 'sawmill') drawWorldSawmill(ctx, { ...p, z: z ?? 0 });
      if (obj.kind === 'goodsShed') drawGoodsShed(ctx, { ...p, z: z ?? 0 });
      ctx.element.dataset[obj.building] = 'complete';
    }
  }
  if (loaders.length) mountLoaders(ctx, loaders);
}
