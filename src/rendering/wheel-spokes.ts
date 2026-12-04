import { point } from './modular/assembly';
import type { Part, Surface } from './modular/assembly';

const HUB = 0.09,
  RIM = 0.412,
  WIDTH = 0.054,
  AXLE_HEIGHT = 0.5,
  FACE = 0.755;

function spoke(x: number, side: number, a: number): Surface {
  const dx = Math.cos(a),
    dz = Math.sin(a),
    px = (-dz * WIDTH) / 2,
    pz = (dx * WIDTH) / 2,
    y = side * FACE;
  const at = (r: number, s: number) =>
    point(x + dx * r + s * px, y, AXLE_HEIGHT + dz * r + s * pz);
  return {
    kind: 'surface',
    color: 0x343b34,
    points: [at(HUB, -1), at(RIM, -1), at(RIM, 1), at(HUB, 1)],
  };
}

export function spokePart(axles: number[], phase: number, shift: number): Part {
  return {
    id: 'spokes',
    origin: point(),
    shapes: axles.flatMap((x) =>
      [-1, 1].flatMap((side) =>
        Array.from({ length: 16 }, (_, i) =>
          spoke(x + shift, side, phase + (i * Math.PI) / 8),
        ),
      ),
    ),
  };
}
