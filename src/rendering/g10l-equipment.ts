import { g10Fittings } from './goods-fittings';
import { boxFaces } from './p8-hatches';
import { boilerRing, BOILER_RING_WIDTH } from './boiler-ring';
import { G10L as g } from '../shared/g10l-geometry';
import { fireboxBackhead } from './cab-interior';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G81 as c, g81Part } from './g81-spec';
import { P8 } from './p8-spec';

const cab = P8.cabFront + g.cabShift + g.cabExtension;
export const sandHinge = p(g.sand.x, -0.36, g.sand.z - 0.04);
export function sandCover() {
  const { x, z } = g.sand;
  return g81Part('sand-lid', [
    ...boxFaces(box(x - 0.36, -0.36, z - 0.04, 0.72, 0.72, 0.04, c.greenLight)),
    tube(
      p(x - 0.09, -0.36, z - 0.04),
      p(x + 0.09, -0.36, z - 0.04),
      0.033,
      c.black,
    ),
  ]);
}
export function equipment() {
  const { x } = g.sand;
  const pitch = (P8.smokeboxRear - cab) / 5;
  return [
    g81Part('sand-box', [
      box(x - 0.33, -0.33, 3.38, 0.66, 0.66, sandHinge.z - 3.38, c.green),
      box(x - 0.29, -0.29, sandHinge.z - 0.004, 0.58, 0.58, 0.007, c.black),
    ]),
    g81Part('backhead', backhead()),
    g81Part('feed-pump', pump(-1, 1.52)),
    g81Part('air-pump', pump(1, 1.05)),
    ...[-1, 1].flatMap((s) => [
      g81Part('fittings:' + s, fittings(s)),
      g81Part('apron:' + s, apron(s)),
    ]),
    g81Part(
      'boiler-bands',
      [1, 2, 3, 4].map((i) =>
        boilerRing(cab + i * pitch - BOILER_RING_WIDTH / 2, P8),
      ),
    ),
    g81Part('reservoir', reservoir()),
    ...g10Fittings(),
  ];
}
function fittings(s: number) {
  return [
    tube(p(cab, s * 0.8, 3.15), p(P8.cabFront, s * 0.8, 3.15), 0.023, c.green),
    ...[0.74, 2.15, 5.49].map((x) =>
      tube(p(x, s * 0.8, 2.74), p(x, s * 0.84, 2.74), 0.092, c.greenLight),
    ),
    tube(
      p(-2.61, s * 1.35, g.deckZ),
      p(-2.61, s * 1.35, 2.87),
      0.025,
      c.greenLight,
    ),
    tube(
      p(-2.61, s * 1.35, 2.87),
      p(-2.51, s * 1.29, 2.87),
      0.025,
      c.greenLight,
    ),
  ];
}
function reservoir() {
  const y = -0.99;
  return [
    tube(p(2.94, y, 1.82), p(5.45, y, 1.82), 0.2, c.green),
    ...[3.1, 5.21].map((x) =>
      tube(p(x, y, 1.82), p(x + 0.05, y, 1.82), 0.217, c.black),
    ),
  ];
}
function pump(s: number, x: number) {
  const y = s * 1.02;
  return [
    tube(p(x, y, 1.56), p(x, y, 2.77), 0.073, c.black),
    tube(p(x, y, 1.56), p(x, y, 2.02), 0.174, c.black),
    tube(p(x, y, 2.1), p(x, y, 2.53), 0.15, c.green),
    ...[1.61, 1.71, 1.81, 1.91, 2.02, 2.11, 2.5].map((z) =>
      tube(p(x, y, z), p(x, y, z + 0.037), 0.19, c.black),
    ),
  ];
}
function apron(s: number) {
  return [
    box(7.21, s * 0.824 - 0.018, 2.73, 0.75, 0.036, 0.34, c.black),
    tube(p(7.51, s * 0.816, 2.05), p(7.51, s * 0.864, 2.05), 0.081, c.brass),
    box(7.29, s * 1.12 - 0.09, 1.56, 0.44, 0.18, 0.065, c.black),
    tube(p(7.51, s * 1.53, 0.92), p(7.51, s * 1.57, 0.92), 0.11, c.greenLight),
    tube(p(8.06, s * 1.14, 1.32), p(8.27, s * 1.14, 1.32), 0.091, c.black),
    tube(p(8.66, s * 1.02, 1.49), p(8.66, s * 1.02, 1.64), 0.019, c.black),
  ];
}
function backhead() {
  const x = cab - 0.56;
  return [
    fireboxBackhead({
      x,
      half: 0.73,
      bottom: g.deckZ,
      shoulder: 2.67,
      top: 3.42,
    }),
    tube(p(x, 0, 2.16), p(x - 0.05, 0, 2.16), 0.235, c.black),
    ...[-1, 1].flatMap((side) => gauges(x, side)),
  ];
}

function gauges(x: number, s: number) {
  return [
    tube(p(x, s * 0.26, 3.02), p(x - 0.05, s * 0.26, 3.02), 0.113, c.brass),
    tube(
      p(x - 0.05, s * 0.26, 3.02),
      p(x - 0.065, s * 0.26, 3.02),
      0.09,
      c.steel,
    ),
    tube(p(x - 0.06, s * 0.56, 2), p(x - 0.06, s * 0.56, 2.91), 0.037, c.brass),
    tube(
      p(x - 0.06, s * 0.56, 2.91),
      p(x - 0.06, s * 0.26, 3.02),
      0.03,
      c.brass,
    ),
  ];
}

export function smokeboxSaddle() {
  const section = (x: number) => [
    p(x, -0.98, 1.56),
    p(x, 0.98, 1.56),
    p(x, 0.69, 2.56),
    p(x, -0.69, 2.56),
  ];
  const back = section(7.04),
    front = section(8.0);
  return [
    surface([...back].reverse(), c.black),
    surface(front, c.black),
    surface([back[0], front[0], front[3], back[3]], c.black),
    surface([front[1], back[1], back[2], front[2]], c.black),
  ];
}
