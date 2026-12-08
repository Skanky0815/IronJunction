import { point, type Vec3 } from './modular/assembly';
import { S9 } from './s9-spec';

export const S9_LAMP_Z = S9.bufferZ + 0.14 + 0.37;

export function s9LampPosition(end: number, side: number) {
  return point(end > 0 ? S9.front : S9.rear, side * 0.95, S9_LAMP_Z);
}

export function s9CrewAnchors(): Record<string, Vec3> {
  const z = S9.cabFloorZ - 0.12;
  return {
    'crew:driver': point(-1.55, 0.95, z),
    'crew:fireman': point(-1.55, -0.8, z),
    'crew:driver-rest': point(-1.15, 1.31, 2.7),
  };
}
