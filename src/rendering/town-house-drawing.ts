import { addTownLettering } from './town-house-lettering';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts } from './modular/drawing';
import { placedTownHouseParts } from './town-house-model';
import { estateMesh } from './worker-estate-mesh';
import { placeAssembly } from './modular/assembly';
export function createTownHouse(
  key: string,
  materials: MaterialPalette,
  angle = 0,
  title?: string,
) {
  const object = new Container({ label: 'scenery:town-house:' + key }),
    g = new ModelLayer();
  const parts = placedTownHouseParts(key, angle);
  const split = labMesh(parts);
  paintAssemblyParts(
    g,
    placeAssembly({ id: 'town-drawing', parts: split }, {}),
    true,
    {
      ...materials,
      townPlaster: materials.hutPlaster,
      townDoor: materials.platformGreenWood,
    },
    true,
    false,
  );
  object.addChild(g);
  addTownLettering(object, parts, title);
  return object;
}

function labMesh(parts: ReturnType<typeof placedTownHouseParts>) {
  return estateMesh(
    parts.map((p) => ({
      ...p,
      parent: undefined,
      origin: p.position,
      yaw: p.angle,
    })),
  );
}
