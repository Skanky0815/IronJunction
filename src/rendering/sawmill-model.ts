import { boardCraneBase, craneMotion } from './board-crane';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box } from './platform-primitives';
import { buildingWallRing } from './building-masonry';
import { sawmillFacades } from './sawmill-facades';
import { sawmillRoofs } from './sawmill-roof';
import { sawmillYard } from './sawmill-yard';

export const SAWMILL_VARIANTS = {
  complete: 'Gesamtanlage',
  crane: 'Modul · Holzkran',
  hall: 'Modul · Sägehalle',
  engine: 'Modul · Maschinenhaus',
  storage: 'Modul · Holzlager',
};
export type SawmillVariant = keyof typeof SAWMILL_VARIANTS;
export const sawmillPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: `sawmill:${id}`,
  parent: 'sawmill',
  origin,
  shapes,
});
export function sawmillParts(variant: SawmillVariant): Part[] {
  const root: Part = {
    id: 'sawmill',
    origin: point(),
    shapes: [],
    anchors: {
      ground: point(),
      loading: point(4, 4.1, 0.3),
      logs: point(11, 3.8, 0),
      boards: point(13, -2, 0),
      engine: point(-14, -5, 0),
      selection: point(-6, 0, 3),
    },
  };
  if (variant === 'crane') return craneParts(root);
  const hall = [...hallBody(), ...sawmillFacades(), ...sawmillRoofs('hall')];
  const engine = [...engineBody(), ...sawmillRoofs('engine')];
  const storage = sawmillYard();
  return [
    root,
    ...(variant === 'complete'
      ? [...hall, ...engine, ...storage]
      : variant === 'hall'
        ? hall
        : variant === 'engine'
          ? engine
          : storage),
  ];
}
function hallBody(): Part[] {
  return [
    sawmillPart('hall:foundation', [
      box(-18, -3.5, 0, 24, 7, 0.3, 0x906449, 'hutBrick'),
    ]),
    sawmillPart(
      'hall:walls',
      buildingWallRing(24, 7, 0.3, 3.8, 0x82735a, 'sawmillBoard'),
      point(-6),
    ),
  ];
}
function engineBody(): Part[] {
  return [
    sawmillPart('engine:foundation', [
      box(-17, -7, 0, 6, 4, 0.25, 0x906449, 'hutBrick'),
    ]),
    sawmillPart(
      'engine:walls',
      buildingWallRing(6, 4, 0.25, 3, 0xa16b50, 'hutBrick'),
      point(-14, -5),
    ),
    sawmillPart('engine:chimney-base', [
      box(-12, -6.5, 0, 0.85, 0.85, 6.25, 0x9b6348, 'hutBrick'),
    ]),
    sawmillPart('engine:chimney-top', [
      box(-12, -6.5, 6.25, 0.85, 0.85, 2.25, 0x9b6348, 'hutBrick'),
      box(-12.1, -6.6, 7.9, 1.05, 1.05, 0.2, 0xa16b50, 'hutBrick'),
      box(-12.04, -6.54, 8.45, 0.93, 0.93, 0.18, 0x9b6348, 'hutBrick'),
      box(-11.86, -6.36, 8.635, 0.57, 0.57, 0.015, 0x30332b),
    ]),
  ];
}
export function placedSawmillParts(variant: SawmillVariant, angle = 0) {
  return placeAssembly(
    { id: `sawmill:${variant}`, parts: sawmillParts(variant) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function craneParts(root: Part): Part[] {
  return [
    root,
    ...[...boardCraneBase(4, true), ...craneMotion(6, 0.67, 1.8)].map(
      (p, i) => ({
        id: p.id + ':' + i,
        origin: p.position,
        yaw: p.angle,
        shapes: p.shapes,
      }),
    ),
  ];
}
