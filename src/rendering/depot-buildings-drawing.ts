import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts } from './modular/drawing';
import { createGroundBase } from './ground-fringe';
import { isShedRoof, placedEngineShedParts } from './engine-shed-model';
import type { EngineShedVariant } from './engine-shed-model';
import { placedWaterTowerParts } from './water-tower-model';
import type { WaterTowerVariant } from './water-tower-model';
import { SHED_HALF_LENGTH, SHED_HALF_WIDTH } from './engine-shed-layout';
import { WATER_TOWER, cornerRadius } from './water-tower-layout';

export const ENGINE_SHED_ROOF = 'engine-shed-roof';

export function createEngineShed(
  variant: EngineShedVariant,
  materials: MaterialPalette,
  angle = 0,
  ground = true,
) {
  const object = new Container({ label: `scenery:engine-shed:${variant}` }),
    parts = placedEngineShedParts(variant, angle);
  if (ground && variant !== 'roof')
    object.addChild(
      rotated(groundBase(SHED_HALF_LENGTH + 1, SHED_HALF_WIDTH + 1.5), angle),
    );
  paint(
    object,
    parts.filter((p) => !isShedRoof(p)),
    materials,
  );
  paint(object, parts.filter(isShedRoof), materials).label = ENGINE_SHED_ROOF;
  return object;
}

export function createWaterTower(
  variant: WaterTowerVariant,
  materials: MaterialPalette,
  angle = 0,
  ground = true,
) {
  const object = new Container({ label: `scenery:water-tower:${variant}` }),
    reach = cornerRadius(WATER_TOWER.shaftApothem) + 1.2;
  if (ground && variant !== 'housing')
    object.addChild(rotated(groundBase(reach, reach), angle));
  paint(object, placedWaterTowerParts(variant, angle), materials);
  return object;
}

function groundBase(halfX: number, halfY: number) {
  return createGroundBase(
    [{ x: -halfX, y: -halfY, w: halfX * 2, h: halfY * 2 }],
    'building',
  );
}

function rotated(base: Container, angle: number) {
  base.rotation = angle;
  return base;
}

function paint(
  object: Container,
  parts: PlacedPart[],
  materials: MaterialPalette,
) {
  const g = new ModelLayer();
  paintAssemblyParts(g, parts, true, materials, true, false);
  object.addChild(g);
  return g;
}
