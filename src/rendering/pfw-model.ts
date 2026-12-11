import { point, placeAssembly, transform, type Part } from './modular/assembly';
import { pfwFrame } from './pfw-frame';
import { pfwRunningGear } from './pfw-gear';
import { pfwWalls } from './pfw-walls';
import { pfwDoors } from './pfw-doors';
import { pfwRoof } from './pfw-roof';
import { pfwCab } from './pfw-cab';
import { pfwAnchors, pfwLampSockets } from './pfw-anchors';
import { stillPfw } from './pfw-spec';

export function pfwParts(motion = stillPfw()): Part[] {
  return [
    { id: 'pfw', origin: point(), shapes: [], anchors: pfwAnchors() },
    ...pfwFrame(),
    ...pfwRunningGear(),
    ...pfwWalls(motion),
    ...pfwDoors(motion),
    ...pfwLampSockets(),
    ...pfwRoof(),
    ...pfwCab(),
  ];
}
export function placedPfw(angle = 0, motion = stillPfw()) {
  return placeAssembly({ id: 'pfw', parts: pfwParts(motion) }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
