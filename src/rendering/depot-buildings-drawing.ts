import { roundhouseBays, roundhouseParts } from './roundhouse-model';
import type { TablePlan } from '../levels/depot';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { PlacedPart } from './modular/assembly';
import type { MaterialPalette } from './coal-materials';
import { paintAssemblyParts } from './modular/drawing';
import { createGroundBase } from './ground-fringe';
import {
  isShedRoof,
  placedEngineShedParts,
  shedSpecOf,
} from './engine-shed-model';
import type { EngineShedVariant } from './engine-shed-model';
import { placedWaterTowerParts } from './water-tower-model';
import type { WaterTowerVariant } from './water-tower-model';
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
  const spec = shedSpecOf(variant);
  if (ground && variant !== 'roof')
    object.addChild(
      rotated(groundBase(spec.length / 2 + 1, spec.width / 2 + 1.5), angle),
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

export function createRoundhouse(
  plan: TablePlan,
  materials: MaterialPalette,
  angle = 0,
) {
  const root = new Container({ label: 'scenery:engine-shed:roundhouse' });
  const bays = roundhouseBays(plan).map((bay, i) => {
    const parts = roundhouseParts(plan, i, angle);
    paint(
      root,
      parts.filter((p) => !isShedRoof(p)),
      materials,
    );
    const roof = paint(root, parts.filter(isShedRoof), materials);
    roof.label = ENGINE_SHED_ROOF + '-' + bay.stall;
    return { ...bay, roof };
  });
  return { root, bays };
}
