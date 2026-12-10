import { point, type Vec3 } from './modular/assembly';
import { G3 } from './g3-spec';

export const G3_LAMP_Z = G3.bufferZ + 0.14 + 0.37;

export function g3LampPosition(end: number, side: number) {
  return point(end > 0 ? G3.front : G3.rear, side * 0.95, G3_LAMP_Z);
}

export function g3CrewAnchors(): Record<string, Vec3> {
  const z = G3.deckZ - 0.12;
  return {
    'crew:driver': point(-1.0, 0.9, z),
    'crew:fireman': point(-1.0, -0.8, z),
    'crew:driver-rest': point(-0.75, 1.29, 2.27),
  };
}
