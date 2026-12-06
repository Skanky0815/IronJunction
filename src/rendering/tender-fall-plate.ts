import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { surface, tube } from './platform-primitives';

type Shape = Part['shapes'][number];
const PLATE = 0x1f2220;
const THICKNESS = 0.012;

export type FallPlate = {
  hinge: number;
  tip: number;
  hingeZ: number;
  tipZ: number;
  half: number;
};

export function tenderFallPlate(p: FallPlate): Shape[] {
  const at = (x: number, y: number, z: number) => point(x, y, z);
  const top = (x: number, z: number) => [
    at(x, -p.half, z + THICKNESS),
    at(x, p.half, z + THICKNESS),
  ];
  const [h0, h1] = top(p.hinge, p.hingeZ),
    [t0, t1] = top(p.tip, p.tipZ);
  const low = (q: ReturnType<typeof at>) => at(q.x, q.y, q.z - THICKNESS);
  return [
    surface([h0, t0, t1, h1], PLATE),
    surface([low(h0), low(h1), low(t1), low(t0)], PLATE),
    surface([t0, low(t0), low(t1), t1], PLATE),
    ...[
      [h0, t0],
      [t1, h1],
    ].map(([a, b]) => surface([a, b, low(b), low(a)], PLATE)),
    tube(
      at(p.hinge, -p.half + 0.05, p.hingeZ + 0.01),
      at(p.hinge, p.half - 0.05, p.hingeZ + 0.01),
      0.018,
      PLATE,
    ),
  ];
}
