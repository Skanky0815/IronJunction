import type { SquarePlan } from '../levels/station-structures';

import { point, type Part } from './modular/assembly';
import { box } from './platform-primitives';
import { lampPart, benchPart } from './platform-furniture';
import { placedStationPerson } from './station-people-model';
export { townRow } from './town-rows';
export function squareParts({
  surfaces,
  fixtures,
  people,
}: SquarePlan): Part[] {
  return [
    {
      id: 'forecourt',
      origin: point(),
      shapes: surfaces.map(
        ({ x, y, z, width, depth, height, color, material }) =>
          box(x, y, z, width, depth, height, color, material),
      ),
    },
    ...fixtures.map(({ kind, ...site }) => ({
      ...(kind === 'lamp' ? lampPart(false) : benchPart()),
      ...site,
    })),
    ...people.flatMap(([kind, x, y, angle, z], i) =>
      placedStationPerson(kind, point(x, y, z), angle).map((p) => ({
        id: 'guest' + i + ':' + p.id,
        origin: p.position,
        yaw: p.angle,
        shapes: p.shapes,
      })),
    ),
  ];
}
