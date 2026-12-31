import { personnelDrawing } from './personnel-drawing';
import { SAWMILL_STOCK_PARTS } from './sawmill-stock';
import { SAWMILL_GROUND } from './yard-grounds';
import { facesCamera } from './gpu/gpu-routing';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { placedSawmillParts } from './sawmill-model';
import type { SawmillVariant } from './sawmill-model';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import { createGroundBase } from './ground-fringe';

function drawnParts(variant: SawmillVariant, angle: number, stock: boolean) {
  return placedSawmillParts(variant, angle).filter(
    (p) => stock || !SAWMILL_STOCK_PARTS.includes(p.id),
  );
}

export function createSawmill(
  variant: SawmillVariant,
  materials: MaterialPalette,
  angle = 0,
  ground = true,
  stock = true,
) {
  if (variant === 'crane') return cranePreview(angle, materials);
  const object = new Container(),
    parts = drawnParts(variant, angle, stock);
  if (variant === 'complete' && ground) addGround(object, angle);
  paint(
    object,
    parts.filter((p) => !p.id.includes(':opening:')),
    materials,
  );
  paintFacades(object, parts, materials);
  paint(
    object,
    parts.filter((p) => p.id.endsWith(':roof')),
    materials,
  );
  paint(
    object,
    parts.filter((p) => p.id.endsWith(':chimney-top')),
    materials,
  );
  object.label = `scenery:sawmill:${variant}`;
  return object;
}
function addGround(object: Container, angle: number) {
  const ground = createGroundBase(SAWMILL_GROUND, 'building');
  ground.rotation = angle;
  object.addChild(ground);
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

function paintFacades(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  const openings = new ModelLayer();
  paintAssemblyInOrder(
    openings,
    parts.filter(
      (p) =>
        (p.id.includes(':opening:') ||
          p.id.includes(':hall:frame:') ||
          p.id.includes(':hall:end-frame:')) &&
        facesCamera(p.angle),
    ),
    materials,
  );
  object.addChild(openings);
}

function cranePreview(angle: number, materials: MaterialPalette) {
  return personnelDrawing(
    placedSawmillParts('crane'),
    angle,
    'Holzkran',
    materials,
  );
}
