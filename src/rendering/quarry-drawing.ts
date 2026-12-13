import { facesCamera } from './gpu/gpu-routing';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { MaterialPalette } from './coal-materials';
import type { PlacedPart } from './modular/assembly';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { placedQuarryParts } from './quarry-model';
import type { QuarryVariant } from './quarry-model';
import { createGroundBase } from './ground-fringe';
export function createQuarry(
  variant: QuarryVariant,
  materials: MaterialPalette,
  angle = 0,
) {
  const object = new Container(),
    parts = placedQuarryParts(variant, angle);
  if (variant === 'complete') addGround(object, angle);
  paint(
    object,
    parts.filter((p) => !p.id.includes(':opening:')),
    materials,
  );
  const front = new ModelLayer();
  paintAssemblyInOrder(
    front,
    parts.filter((p) => p.id.includes(':opening:') && facesCamera(p.angle)),
    materials,
  );
  object.addChild(front);
  paint(
    object,
    parts.filter((p) => p.id.endsWith(':roof')),
    materials,
  );
  object.label = `scenery:quarry:${variant}`;
  return object;
}
function paint(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  const g = new ModelLayer();
  paintAssemblyParts(g, parts, true, materials, true, false);
  object.addChild(g);
}

function addGround(object: Container, angle: number) {
  const ground = createGroundBase(
    [{ x: -17, y: -5.5, w: 37, h: 13 }],
    'building',
  );
  ground.rotation = angle;
  object.addChild(ground);
}
