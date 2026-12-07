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
export function drawTownHouses(ctx: WorldContext, sites: TownHouseSite[]) {
  const materials = townMaterials(ctx);
  const templates = new Map<string, ReturnType<typeof townTemplate>>();
  let vertices = 0,
    bytes = 0;
  for (const site of sites) {
    let template = templates.get(site.key);
    if (!template) {
      template = townTemplate(site.key, materials);
      templates.set(site.key, template);
      vertices += template.vertices;
      bytes += template.create.bytes;
    }
    const model = template.create();
    model.root.eventMode = 'none';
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
  return { vertices, bytes, templates: templates.size, houses: sites.length };
}
function townTemplate(key: string, materials: WorldContext['artwork']['coal']) {
  const parts = placedTownHouseParts(key),
    faces = townHouseFaces(parts);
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
