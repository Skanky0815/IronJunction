import { QUARRY_PLANT_GROUND } from './yard-grounds';
import { facesCamera } from './gpu/gpu-routing';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import { placeAssembly, point, transform } from './modular/assembly';
import type { PlacedPart } from './modular/assembly';
import { GRAVEL_STOCK_PREFIX, quarryPlantParts } from './quarry-plant-model';
import { quarryConveyorParts } from './quarry-conveyors';
import { paintAssemblyParts, paintAssemblyInOrder } from './modular/drawing';
import type { MaterialPalette } from './coal-materials';
import { createGroundBase } from './ground-fringe';
const sitePart = (id: string, stock: boolean) =>
  !highFeed(id) && (stock || !id.startsWith(GRAVEL_STOCK_PREFIX));
export function createQuarryPlantSite(
  materials: MaterialPalette,
  angle: number,
  stock = true,
) {
  const parts = placedPlant(angle).filter((p) => sitePart(p.id, stock));
  const object = new Container();
  paint(
    object,
    parts.filter((p) => p.id.startsWith(GRAVEL_STOCK_PREFIX)),
    materials,
  );
  if (Math.sin(angle) >= -1e-6) paintRawFeed(object, parts, materials);
  paint(
    object,
    parts.filter(
      (p) =>
        !p.id.includes(':opening:') &&
        !p.id.includes(':conveyor:') &&
        !topFinish(p.id) &&
        !p.id.startsWith(GRAVEL_STOCK_PREFIX),
    ),
    materials,
  );
  paintOpenings(object, parts, materials);
  if (Math.sin(angle) < -1e-6) paintRawFeed(object, parts, materials);
  object.label = 'scenery:quarry:plant-site';
  return object;
}
export function quarryPlantGround(angle: number) {
  const ground = createGroundBase(QUARRY_PLANT_GROUND, 'building');
  ground.rotation = angle;
  return ground;
}
function paint(
  layer: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  const g = new ModelLayer();
  paintAssemblyParts(g, parts, true, materials, true, false);
  layer.addChild(g);
}

function placedPlant(angle: number) {
  const root = { id: 'quarry', origin: point(), shapes: [] };
  const parts = placeAssembly(
    { id: 'quarry:plant', parts: [root, ...quarryPlantParts()] },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
  return parts;
}

function paintOpenings(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  const openings = new ModelLayer();
  paintAssemblyInOrder(
    openings,
    parts.filter((p) => p.id.includes(':opening:') && facesCamera(p.angle)),
    materials,
  );
  object.addChild(openings);
}

const highFeed = (id: string) =>
  /:(lift|distributor|distributor-chutes)$/.test(id);
export function createQuarryHighFeed(
  materials: MaterialPalette,
  angle: number,
) {
  const object = new Container();
  const parts = quarryConveyorParts()
    .filter((p) => highFeed(p.id))
    .map((p) => ({
      ...p,
      position: transform(p.origin, point(), angle),
      angle: (p.yaw ?? 0) + angle,
    }));
  paint(
    object,
    placedPlant(angle).filter((p) => p.id.endsWith(':workshop:roof')),
    materials,
  );
  paint(object, parts, materials);
  object.label = 'scenery:quarry:overhead-feed';
  return object;
}

function paintRawFeed(
  layer: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  paint(
    layer,
    parts.filter((p) => p.id.endsWith(':conveyor:raw')),
    materials,
  );
}

const topFinish = (id: string) =>
  id.endsWith(':roof') || id.endsWith(':chimney-top');
export function createQuarryRoofOverlay(
  materials: MaterialPalette,
  angle: number,
) {
  const object = new Container(),
    parts = placedPlant(angle);
  paint(
    object,
    parts.filter((p) => p.id.endsWith(':crusher:roof')),
    materials,
  );
  paint(
    object,
    parts.filter((p) => p.id.endsWith(':chimney-top')),
    materials,
  );
  object.label = 'scenery:quarry:roof-overlay';
  return object;
}
