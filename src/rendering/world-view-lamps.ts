import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { placeAssembly } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { lampPart } from './platform-furniture';
import { addLightPools, SIDEWALK } from './world-view-light-pools';
import type { WorldContext } from './world-view-types';

type LampSite = { x: number; y: number };
const templates = new WeakMap<
  WorldContext['artwork']['coal'],
  ReturnType<typeof createGpuStaticTemplate>
>();

function lampTemplate(materials: WorldContext['artwork']['coal']) {
  let create = templates.get(materials);
  if (!create) {
    create = createGpuStaticTemplate(
      assemblyFaces(
        placeAssembly({ id: 'street-lamp', parts: [lampPart(false)] }, {}),
      ),
      materials,
    );
    templates.set(materials, create);
  }
  return create;
}

export function addStreetLamps(
  ctx: WorldContext,
  materials: WorldContext['artwork']['coal'],
  sites: LampSite[],
) {
  const create = lampTemplate(materials);
  for (const p of sites) {
    const model = create();
    model.place(p.x, p.y, 0);
    model.root.position.set(p.x, p.y);
    model.root.label = 'scenery:street-lamp:gpu';
    model.root.eventMode = 'none';
    ctx.layers.scenery.addChild(model.root);
  }
  addLightPools(
    ctx,
    sites.map((p) => ({ ...p, z: SIDEWALK })),
  );
}
