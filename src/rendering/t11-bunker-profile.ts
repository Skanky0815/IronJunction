import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { assemblyFaces } from './modular/mesh';
import { T11 } from './t11-spec';

export const t11BunkerRear = (z: number) =>
  T11.frameRear -
  T11.bunkerRearLean *
    Math.max(
      0,
      Math.min(1, (z - T11.cabFloorZ) / (T11.bunkerTopZ - T11.cabFloorZ)),
    );
export function t11BunkerShell(shapes: Part['shapes']): Part['shapes'] {
  return assemblyFaces([
    { id: 'bunker', origin: point(), position: point(), angle: 0, shapes },
  ]).map((f) => ({
    kind: 'surface',
    color: f.color,
    material: f.material,
    points: f.points.map((p) =>
      point(
        T11.cabRear +
          ((p.x - T11.cabRear) * (T11.cabRear - t11BunkerRear(p.z))) /
            (T11.cabRear - T11.frameRear),
        p.y,
        p.z,
      ),
    ),
  }));
}
