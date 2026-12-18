import { withDetail } from './modular/shape-detail';
import { addTownLettering } from './town-house-lettering';
import { townHouseFaces } from './town-house-faces';
import { placedTownHouseParts } from './town-house-model';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import type { WorldContext } from './world-view-types';
export type TownHouseSite = {
  key: string;
  x: number;
  y: number;
  angle: number;
  sign?: string;
};
export function drawTownHouses(
  ctx: WorldContext,
  sites: TownHouseSite[],
  elevation = 0,
) {
  const steps = townHouseSteps(ctx, sites, elevation);
  let next = steps.next();
  while (!next.done) next = steps.next();
  return next.value;
}
export function* townHouseSteps(
  ctx: WorldContext,
  sites: TownHouseSite[],
  elevation = 0,
) {
  const materials = townMaterials(ctx);
  const templates = new Map<string, ReturnType<typeof townTemplate>>();
  const stats = { vertices: 0, bytes: 0, ms: 0 };
  for (const site of sites) {
    const start = performance.now();
    let template = templates.get(site.key);
    if (!template) {
      template = townTemplate(site.key, materials, elevation);
      templates.set(site.key, template);
      stats.vertices += template.vertices;
      stats.bytes += template.create.bytes;
    }
    placeHouse(ctx, site, template);
    stats.ms += performance.now() - start;
    yield;
  }
  return {
    ...stats,
    templates: templates.size,
    houses: sites.length,
  };
}
function placeHouse(
  ctx: WorldContext,
  site: TownHouseSite,
  template: ReturnType<typeof townTemplate>,
) {
  const model = template.create();
  model.place(site.x, site.y, site.angle);
  model.root.position.set(site.x, site.y);
  addTownLettering(
    model.root,
    template.parts,
    'sign' in site ? site.sign : undefined,
    site.angle,
  );
  ctx.layers.scenery.addChild(model.root);
}
function townTemplate(
  key: string,
  materials: WorldContext['artwork']['coal'],
  elevation: number,
) {
  const parts = placedTownHouseParts(key);
  if (elevation) for (const part of parts) part.position.z += elevation;
  const faces = withDetail('building', () => townHouseFaces(parts));
  return {
    parts,
    vertices: faces.reduce((sum, face) => sum + face.points.length, 0),
    create: createGpuStaticTemplate(faces, materials),
  };
}

export function townMaterials(ctx: WorldContext) {
  return {
    ...ctx.artwork.coal,
    ...ctx.artwork.platform,
    townPaving: ctx.artwork.platform.platformStone,
    townPlaster: ctx.artwork.platform.hutPlaster,
    townDoor: ctx.artwork.platform.platformGreenWood,
  };
}
