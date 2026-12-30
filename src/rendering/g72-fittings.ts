import { G72 } from '../shared/g9-geometry';
import { G81 as c, g81Part } from './g81-spec';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';

const pumpX = (G72.drivers[0] + G72.drivers[1]) / 2;

function airPump() {
  const at = (z: number) => p(0, 1.035, z);
  return g81Part(
    'air-pump',
    [
      box(-0.15, 0.895, 1.36, 0.3, 0.28, 0.065, c.black),
      tube(at(1.42), at(1.85), 0.147, c.black),
      tube(at(1.85), at(2.04), 0.049, c.steel),
      tube(at(2.04), at(2.41), 0.121, c.black),
      ...[1.43, 1.8, 2.04, 2.37].map((z) =>
        tube(at(z), at(z + 0.045), z < 2 ? 0.163 : 0.137, c.black),
      ),
      tube(at(2.41), at(2.5), 0.079, c.black),
      tube(at(2.5), p(0, 1.035, 2.59), 0.029, c.black),
      tube(p(0, 1.035, 2.59), p(0, 0.635, 2.59), 0.029, c.black),
      tube(at(1.54), p(-0.22, 1.035, 1.54), 0.032, c.black),
      tube(p(-0.22, 1.035, 1.54), p(-0.22, 1.035, 1.19), 0.032, c.black),
      tube(p(-0.22, 1.035, 1.19), p(0.79 - pumpX, 1.015, 1.19), 0.029, c.red),
    ],
    'engine',
    p(pumpX),
  );
}

function smokeboxFitting() {
  const at = (x: number) => p(x, 0.605, 2.92);
  return g81Part(
    'smokebox-fitting',
    [
      box(-0.39, 0.4, 2.758, 0.79, 0.38, 0.043, c.black),
      tube(at(-0.34), at(0.34), 0.139, c.black),
      ...[-0.335, 0.3].flatMap((x) => [
        tube(at(x), at(x + 0.035), 0.15, c.black),
        box(x, 0.39, 2.68, 0.035, 0.24, 0.09, c.black),
      ]),
      tube(at(0.34), at(0.385), 0.072, c.black),
      tube(p(0.26, 0.605, 3.04), p(0.26, 0.605, 3.13), 0.029, c.black),
      tube(at(-0.34), p(-0.47, 0.605, 2.92), 0.031, c.black),
      tube(p(-0.47, 0.605, 2.92), p(-0.6, 0.8, 2.55), 0.031, c.black),
      tube(p(-0.6, 0.8, 2.55), p(-1.22, 0.79, 2.55), 0.031, c.black),
    ],
    'engine',
    p(7.61),
  );
}

export function compoundFittings() {
  return [airPump(), smokeboxFitting()];
}
