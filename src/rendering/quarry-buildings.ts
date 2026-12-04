import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { buildingWallRing } from './building-masonry';
import { tiledRoofSheets, tiledRoofCaps } from './building-tiled-roof';
import { quarryFacades } from './quarry-facades';
const quarryPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: `quarry:${id}`, parent: 'quarry', origin, shapes });
export const quarryCrusherParts = () => [
  ...crusherBody(),
  ...quarryFacades('crusher'),
];
export const quarryWorkshopParts = () => [
  ...workshopBody(),
  ...quarryFacades('workshop'),
];
function crusherBody(): Part[] {
  return [
    quarryPart(
      'crusher:lower',
      buildingWallRing(8, 7, 0.35, 3.05, 0xf3f0e7, 'hutPlaster'),
      point(-12, -1),
    ),
    quarryPart(
      'crusher:upper',
      buildingWallRing(8, 7, 3.4, 4.6, 0xf3f0e7, 'hutPlaster'),
      point(-12, -1),
    ),
    plinth('crusher', 8, 7, point(-12, -1)),
    roof('crusher', point(-12, -1), 4.3, 3.8, 8, 1.8),
  ];
}
function workshopBody(): Part[] {
  return [
    quarryPart(
      'workshop:walls',
      buildingWallRing(12, 6, 0.35, 3.85, 0xf3f0e7, 'hutPlaster'),
      point(-2, 0),
    ),
    plinth('workshop', 12, 6, point(-2)),
    roof('workshop', point(-2), 6.3, 3.3, 4.2, 1.5),
  ];
}
function roof(
  id: string,
  origin: Part['origin'],
  halfLength: number,
  halfDepth: number,
  eave: number,
  rise: number,
): Part {
  const r = { halfLength, halfDepth, eave, rise, hip: false, yaw: 0 };
  return {
    ...quarryPart(
      `${id}:roof`,
      [...tiledRoofSheets(r), ...tiledRoofCaps(r)],
      origin,
    ),
    anchors: {
      ridge: point(0, 0, eave + rise),
      eave: point(0, halfDepth, eave),
    },
  };
}

function plinth(
  id: string,
  width: number,
  depth: number,
  origin: Part['origin'],
) {
  return quarryPart(
    `${id}:plinth`,
    buildingWallRing(width, depth, 0, 0.35, 0xa16b50, 'hutBrick'),
    origin,
  );
}
