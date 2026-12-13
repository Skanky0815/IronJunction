import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import type { PlacedPart } from './modular/assembly';
import type { WorkerHouseVariant } from './worker-house-layout';
import { placedWorkerHouseParts } from './worker-house-model';

export function createWorkerHouse(
  variant: WorkerHouseVariant,
  materials: MaterialPalette,
  angle = 0,
) {
  const object = new Container({ label: `scenery:worker-house:${variant}` });
  const parts = placedWorkerHouseParts(variant, angle);
  const ground = parts.map((p) => ({
    ...p,
    shapes: p.shapes.filter((s) => s.underlay),
  }));
  const body = parts
    .filter((p) => !p.id.startsWith('house:chimney:'))
    .map((p) => ({ ...p, shapes: p.shapes.filter((s) => !s.underlay) }));
  paintLayer(object, ground, materials, true);
  paintLayer(object, body, materials);
  paintLayer(
    object,
    parts.filter((p) => p.id.startsWith('house:chimney:')),
    materials,
  );
  return object;
}
function paintLayer(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
  ground = false,
) {
  const graphics = new ModelLayer();
  if (ground) paintAssemblyInOrder(graphics, parts, materials);
  else paintAssemblyParts(graphics, parts, true, materials, true, false);
  object.addChild(graphics);
}
