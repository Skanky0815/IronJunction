import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { buildingWallRing } from './building-masonry';
import {
  townPart,
  townHeight,
  townLevel,
  TOWN_BASE_HEIGHT,
  townWidth,
  TOWN_PALETTES,
  type TownOptions,
} from './town-house-layout';
export function townTrim(o: TownOptions): Part[] {
  return [cornice(o), entranceSteps(o), ...pilasters(o)];
}
function floorBelts(o: TownOptions) {
  if (o.decor === 'plain') return [];
  return Array.from({ length: Number(o.floors) - 1 }, (_, i) =>
    buildingWallRing(
      townWidth(o) + 0.1,
      8.5,
      townLevel(i + 1) - 0.18,
      0.15,
      TOWN_PALETTES[o.palette].trim,
      'platformStone',
      0.2,
    ),
  ).flat();
}
function pilasters(o: TownOptions): Part[] {
  if (o.decor !== 'ornate') return [];
  return [-1, 1].map((side) => ({
    id: 'town:pilaster:' + side,
    parent: 'town',
    origin: point(side * (townWidth(o) / 2 - 0.23), 4.2, TOWN_BASE_HEIGHT),
    shapes: [
      box(
        -0.19,
        0.01,
        0,
        0.38,
        0.14,
        townHeight(o) - TOWN_BASE_HEIGHT - 0.25,
        TOWN_PALETTES[o.palette].trim,
        'townPlaster',
      ),
    ],
  }));
}

function cornice(o: TownOptions) {
  const w = townWidth(o),
    top = townHeight(o),
    c = TOWN_PALETTES[o.palette];
  return townPart('cornice', [
    ...buildingWallRing(
      w + 0.14,
      8.54,
      top - 0.28,
      0.12,
      c.trim,
      'townPlaster',
      0.22,
    ),
    ...buildingWallRing(
      w + 0.28,
      8.68,
      top - 0.16,
      0.16,
      c.trim,
      'platformStone',
      0.29,
    ),
    ...floorBelts(o),
  ]);
}

function entranceSteps(o: TownOptions) {
  const half = o.entrance === 'double' ? 1.1 : 0.8,
    c = TOWN_PALETTES[o.palette];
  return townPart('entrance-steps', [
    box(-half, 4.18, 0, half * 2, 0.85, 0.18, c.base, 'platformStone'),
    box(
      -half + 0.1,
      4.18,
      0.18,
      half * 2 - 0.2,
      0.5,
      0.2,
      c.trim,
      'platformStone',
    ),
  ]);
}
