import { point, placeAssembly, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';
import {
  WATER_TOWER,
  towerFaces,
  towerFacePart,
  faceWidth,
} from './water-tower-layout';
import {
  towerShaftFace,
  towerCornice,
  towerDoorFace,
} from './water-tower-shaft';
import { towerHousingFace, towerHousingFloor } from './water-tower-housing';
import { towerRoof } from './water-tower-roof';

export const WATER_TOWER_VARIANTS = {
  complete: 'Wasserturm · Backsteinschaft mit Holzbehälter',
  shaft: 'Modul · Backsteinschaft',
  housing: 'Modul · Behälterhaus und Dach',
} as const;
export type WaterTowerVariant = keyof typeof WATER_TOWER_VARIANTS;

export function waterTowerParts(variant: WaterTowerVariant): Part[] {
  return [
    towerRoot(),
    ...(variant === 'housing' ? [] : shaftParts()),
    ...(variant === 'shaft' ? [] : housingParts()),
  ];
}

function shaftParts(): Part[] {
  const a = WATER_TOWER.shaftApothem;
  return towerFaces().flatMap((angle, i) => [
    towerFacePart(
      `shaft:${i}`,
      angle,
      a,
      i === 2
        ? towerDoorFace(faceWidth(a))
        : towerShaftFace(faceWidth(a), i % 2 === 0),
    ),
    towerFacePart(`cornice:${i}`, angle, a, towerCornice(a)),
  ]);
}

function housingParts(): Part[] {
  const a = WATER_TOWER.housingApothem;
  return [
    ...towerFaces().map((angle, i) =>
      towerFacePart(
        `housing:${i}`,
        angle,
        a,
        towerHousingFace(faceWidth(a), i % 2 === 1),
      ),
    ),
    {
      id: 'water-tower:housing-floor',
      parent: 'water-tower',
      origin: point(),
      shapes: towerHousingFloor(),
    },
    {
      id: 'water-tower:roof',
      parent: 'water-tower',
      origin: point(),
      shapes: towerRoof(),
    },
  ];
}

function towerRoot(): Part {
  const { shaftTop, housingTop, roofTop, shaftApothem } = WATER_TOWER;
  return {
    id: 'water-tower',
    origin: point(),
    shapes: [],
    anchors: {
      ground: point(),
      door: point(0, shaftApothem + 0.3, 0.3),
      tankFloor: point(0, 0, shaftTop + 0.6),
      eave: point(0, 0, housingTop),
      apex: point(0, 0, roofTop),
      selection: point(0, 0, housingTop / 2),
    },
  };
}

export function placedWaterTowerParts(
  variant: WaterTowerVariant,
  angle = 0,
): PlacedPart[] {
  return placeAssembly(
    { id: `water-tower:${variant}`, parts: waterTowerParts(variant) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
