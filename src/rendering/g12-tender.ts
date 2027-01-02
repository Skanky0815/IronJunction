import { tenderPanel } from './prussian-panel';
import type { EarlyKey } from '../shared/g12-family';
import { boxFaces } from './p8-hatches';
import { part, sides } from './g12-spec';
import { LOCO_PAINT as c } from './loco-paint';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { turned } from './s9-hatches';
import { g81CoalHeap } from './g81-tender-coal';
import { g81Part } from './g81-spec';
import { p8Component } from './p8-components';
import { panel } from './g81-tender-lining';

function tenderSide(s: number, extension: number, regional: boolean) {
  const y = 1.32 * s;
  return [
    ...(regional ? panel : tenderPanel)(
      -8.41 - extension,
      -3.47,
      y,
      1.33,
      2.62,
    ),
    ...(extension
      ? [-7.42 - extension, -6.14 - extension, -4.78 - extension, -4.43]
      : [-7.42, -6.14, -4.78]
    ).map((x) => box(x - 0.022, y - 0.018, 1.24, 0.044, 0.036, 1.48, c.green)),
    tube(p(-2.65, s * 1.36, 1.7), p(-2.65, s * 1.36, 2.77), 0.022, c.black),
    tube(p(-2.65, s * 1.36, 2.77), p(-3.03, s * 1.32, 2.77), 0.022, c.black),
    tube(p(-3.03, y, 1.68), p(-3.03, y, 2.97), 0.027, c.black),
    box(-3.42, y - 0.046, 1.65, 0.39, 0.092, 1.05, c.green),
    box(-3.42, y - 0.05, 2.68, 0.42, 0.1, 0.048, c.black),
  ];
}
function tenderDoor(s: number) {
  const y = s * 1.34;
  return part(
    'tender-door:' + s,
    [
      box(-3.03, y - 0.023, 1.715, 0.38, 0.046, 0.956, c.green),
      box(-3.03, y - 0.032, 2.658, 0.38, 0.064, 0.035, c.greenLight),
      ...[1.84, 2.49].map((z) =>
        box(-3.056, y + s * 0.028 - 0.016, z, 0.116, 0.032, 0.048, c.black),
      ),
      tube(
        p(-2.71, y + s * 0.048, 2.55),
        p(-2.82, y + s * 0.048, 2.55),
        0.016,
        0xb89c62,
      ),
      box(-2.728, y + s * 0.03 - 0.02, 2.518, 0.036, 0.04, 0.064, c.black),
    ],
    'tender',
  );
}
function rearLadder(s: number) {
  const y = s * 1.255;
  return part(
    'rear-ladder:' + s,
    [
      tube(p(-8.66, y, 1.26), p(-8.66, y, 2.68), 0.023, c.green),
      ...[1.26, 2.68].map((z) =>
        tube(p(-8.66, y, z), p(-8.51, y, z), 0.023, c.green),
      ),
      ...[1.32, 1.84].map((z) =>
        box(-8.76, s * 1.04 - 0.145, z, 0.24, 0.29, 0.038, c.greenLight),
      ),
      tube(
        p(-8.589, s * 0.56, 1.56),
        p(-8.589, s * 0.56, 2.04),
        0.019,
        c.black,
      ),
      ...[1.56, 2.04].map((z) =>
        tube(p(-8.589, s * 0.56, z), p(-8.589, s * 0.66, z), 0.019, c.black),
      ),
    ],
    'tender',
  );
}
function tenderRear() {
  return part(
    'rear-hatch',
    [
      box(-8.565, -0.65, 1.56, 0.038, 1.3, 0.51, c.black),
      box(-8.572, -0.635, 1.575, 0.02, 1.27, 0.48, c.green),
      box(-8.602, -0.234, 1.829, 0.032, 0.468, 0.226, c.black),
      box(-8.736, -1.23, 2.21, 0.22, 2.46, 0.04, c.greenLight),
      box(-8.604, -0.172, 2.547, 0.08, 0.344, 0.042, c.greenLight),
      ...sides.map((s) =>
        box(-8.656, s * 0.82 - 0.021, 2.13, 0.134, 0.042, 0.083, c.green),
      ),
    ],
    'tender',
  );
}
function bunkerTank() {
  const at = (y: number) => p(-7.594, y, 3.045);
  return [
    tube(at(-0.74), at(0.74), 0.177, c.green),
    ...sides.flatMap((s) => [
      tube(at(s * 0.736), at(s * 0.774), 0.147, c.greenLight),
      tube(at(s * 0.49), at(s * 0.523), 0.184, c.black),
      box(-7.69, s * 0.51 - 0.045, 2.742, 0.19, 0.09, 0.18, c.green),
    ]),
  ];
}
function bunkerWall(s: number) {
  const y = s * 1.17;
  const edge = [
    p(-7.82, y, 2.73),
    p(-7.82, y, 3.17),
    p(-7.4, y, 3.36),
    p(-3.94, y, 3.36),
    p(-3.32, y, 3.15),
    p(-3.32, y, 2.73),
  ];
  return [
    surface(s > 0 ? edge : edge.reverse(), c.green),
    box(-7.42, y - 0.032, 3.34, 3.5, 0.064, 0.043, c.greenLight),
    box(-6.76, y - 0.022, 2.73, 0.045, 0.044, 0.62, c.greenLight),
  ];
}
function bunker() {
  const coal = p8Component([g81Part('heap', g81CoalHeap())], ({ x, y, z }) =>
    p(x - 0.13, y, z + 0.38),
  )[0];
  return part(
    'coal-bunker',
    [
      ...coal.shapes,
      ...bunkerTank(),
      box(-7.4, -1.18, 2.73, 0.065, 2.36, 0.62, c.green),
      box(-3.39, -1.18, 2.73, 0.07, 2.36, 0.42, c.green),
      ...sides.flatMap(bunkerWall),
    ],
    'tender',
    { coal: p(-5.34, 0, 3.62) },
  );
}
export function waterLid(open = 0) {
  const pivot = p(-8.32, 0, 2.8);
  return turned(
    part(
      'water-lid',
      [
        ...boxFaces(box(-8.32, -0.96, 2.79, 0.51, 1.92, 0.043, c.green)),
        tube(p(-7.91, -0.16, 2.86), p(-7.91, 0.16, 2.86), 0.023, c.black),
        ...sides.map((s) =>
          tube(
            p(-7.91, s * 0.16, 2.83),
            p(-7.91, s * 0.16, 2.86),
            0.023,
            c.black,
          ),
        ),
      ],
      'tender',
      { hinge: pivot, water: p(-8.065, 0, 2.83) },
    ),
    pivot,
    1.49 * open,
    'y',
  );
}
function lowBunker() {
  const coal = p8Component([g81Part('heap', g81CoalHeap())], ({ x, y, z }) =>
    p(x - 0.13, y, z),
  )[0];
  return part(
    'coal-bunker',
    [
      ...coal.shapes,
      ...sides.flatMap((s) => [
        box(-7.42, s * 1.17 - 0.03, 2.73, 4.14, 0.06, 0.22, c.green),
        box(-7.44, s * 1.17 - 0.05, 2.94, 4.18, 0.1, 0.036, c.greenLight),
      ]),
      box(-7.42, -1.15, 2.73, 0.07, 2.3, 0.22, c.green),
      box(-3.33, -1.15, 2.73, 0.06, 2.3, 0.16, c.green),
    ],
    'tender',
    { coal: p(-5.34, 0, 3.23) },
  );
}
function raisedCoal(rear: number) {
  return p8Component([g81Part('heap', g81CoalHeap())], ({ x, y, z }) =>
    p(
      rear + 0.06 + ((x + 7.22) * (-3.48 - rear)) / 4.02,
      y * 0.94,
      3.47 + (z - 2.9) * 0.69,
    ),
  )[0].shapes;
}
function raisedBunker(extra: number) {
  const rear = -5.84 - extra / 2;
  return part(
    'bunker-extension',
    [
      box(rear, -1.12, 2.74, 0.06, 2.24, 0.8, c.green),
      box(-3.44, -1.12, 2.74, 0.06, 2.24, 0.8, c.green),
      ...sides.flatMap((s) => [
        box(rear, s * 1.12 - 0.04, 2.74, -3.38 - rear, 0.08, 0.8, c.green),
        box(
          rear,
          s * 1.12 - 0.055,
          3.54,
          -3.38 - rear,
          0.11,
          0.04,
          c.greenLight,
        ),
      ]),
      ...raisedCoal(rear),
    ],
    'tender',
  );
}
export function tenderBody(extra = 0, early?: EarlyKey, regional = false) {
  return [
    part(
      'water-tank',
      [
        box(-8.53 - extra, -1.31, 1.22, 5.14 + extra, 2.62, 1.48, c.green),
        box(-8.56 - extra, -1.35, 2.7, 5.21 + extra, 2.7, 0.044, c.greenLight),
        box(-8.3 - extra / 2, -0.93, 2.74, 0.47, 1.86, 0.05, c.black),
        box(-3.39, -1.3, 1.22, 0.35, 2.6, 0.45, c.green),
        box(-3.04, -1.15, 1.22, 0.42, 2.3, 0.45, c.darkRed),
        box(-3.42, -1.31, 1.67, 0.79, 2.62, 0.045, c.black),
        ...sides.flatMap((s) => tenderSide(s, early ? extra : 0, regional)),
      ],
      'tender',
    ),
    tenderRear(),
    ...sides.map(tenderDoor),
    ...sides.map(rearLadder),
    early === 'g121-sachsen'
      ? raisedBunker(extra)
      : early
        ? lowBunker()
        : bunker(),
  ];
}
