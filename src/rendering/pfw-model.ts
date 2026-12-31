import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { pfwFrame } from './pfw-frame';
import { pfwRunningGear } from './pfw-gear';
import { pfwWalls } from './pfw-walls';
import { pfwDoors } from './pfw-doors';
import { pfwRoof } from './pfw-roof';
import { pfwCab } from './pfw-cab';
import { pfwAnchors, pfwLampSockets } from './pfw-anchors';
import { stillPfw } from './pfw-spec';

export function pfwParts(motion = stillPfw(), loaded = true): Part[] {
  return [
    { id: 'pfw', origin: point(), shapes: [], anchors: pfwAnchors() },
    ...pfwFrame(),
    ...pfwRunningGear(),
    ...pfwWalls(motion),
    ...pfwDoors(motion).filter(
      (p) => loaded || !/^pfw:(horse|trunk):/.test(p.id),
    ),
    ...pfwLampSockets(),
    ...pfwRoof(),
    ...pfwCab(),
  ];
}
export function placedPfw(angle = 0, motion = stillPfw(), loaded = true) {
  return placeAssembly({ id: 'pfw', parts: pfwParts(motion, loaded) }, {}).map(
    (p) => ({
      ...p,
      position: transform(p.position, point(), angle),
      angle: p.angle + angle,
    }),
  );
}
