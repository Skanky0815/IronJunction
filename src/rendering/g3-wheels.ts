import { g81Wheel } from './g81-wheel';
import { point, type Part } from './modular/assembly';
import { tube } from './platform-primitives';
import { G3 } from './g3-spec';

export function g3Wheels(
  xs: number[],
  radius: number,
  parent: string,
  driven: boolean,
  rotation = 0,
): Part[] {
  const id = `g3:${parent}`;
  return xs.flatMap((x) =>
    [-1, 1].flatMap((side) =>
      g81Wheel(x, radius, side, driven, rotation, true, driven ? 14 : 10).map(
        (p) => ({ ...p, id: p.id.replace('g81:', `${id}:`), parent: id }),
      ),
    ),
  );
}

export function axles(xs: number[], radius: number, half = 0.85) {
  return xs.map((x) =>
    tube(point(x, -half, radius), point(x, half, radius), 0.085, G3.darkRed),
  );
}
