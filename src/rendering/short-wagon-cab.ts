import { brakeCabInterior } from './brake-cab-interior';
import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { part, sides } from './short-wagon-body';

const red = 0x8e4437,
  iron = 0x323532;
const cabLength = 0.77;
const shelterOffset = -0.29;
const height = (y: number) => 1.84 + 0.075 * y;
const black = 0x232526;
const spindle = point(0.65, 0.77, 1.01);
const handle = point(spindle.x, spindle.y + 0.19, spindle.z);
const deck = 1.305;

const shelterTop = deck + height(0.66) + 0.035;

export function shelterBounds(half: number) {
  const x = start(half);
  return [x - 0.04, x + cabLength + 0.04, 0.66, shelterTop, shelterOffset];
}

function openRoof() {
  const end = cabLength + 0.04;
  const at = (x: number, y: number, dz = 0) => point(x, y, height(y) + dz);
  const rim = (dz: number) => [
    at(-0.04, -0.66, dz),
    at(end, -0.66, dz),
    at(end, 0.66, dz),
    at(-0.04, 0.66, dz),
  ];
  const upper = rim(0.035),
    lower = rim(0);
  return [
    surface(upper, 0x56606a, 'wagonRoof'),
    surface([...lower].reverse(), 0x524038),
    ...lower.map((p, i) => {
      const j = (i + 1) % 4;
      return surface([p, lower[j], upper[j], upper[i]], red);
    }),
  ];
}

function openWalls() {
  const end = cabLength;
  const top = (x: number) => point(x, -0.56, height(-0.56));
  const back = [point(0, -0.56, 0), point(end, -0.56, 0), top(end), top(0)];
  return [
    ...transverseWalls(end),
    surface([...back].reverse(), 0x68706b, 'coachPaint'),
    surface(
      back.map((p) => point(p.x, -0.61, p.z)),
      red,
      'coachPaint',
    ),
  ];
}

function transverseWalls(end: number) {
  const panel = (x: number, width: number) => [
    point(x, -width, 0),
    point(x, width, 0),
    point(x, width, height(width)),
    point(x, -width, height(-width)),
  ];
  return sides.flatMap((s) => {
    const x = s > 0 ? end : 0;
    const inside = x - s * 0.05;
    const front = panel(x, 0.61);
    const inner = panel(inside, 0.61);
    return [
      surface(s > 0 ? front : [...front].reverse(), red, 'coachPaint'),
      surface(s > 0 ? [...inner].reverse() : inner, 0x68706b, 'coachPaint'),
      surface([front[1], inner[1], inner[2], front[2]], red, 'coachPaint'),
    ];
  });
}

function controls() {
  return [
    box(0.08, -0.54, 0.48, 0.41, 0.26, 0.055, 0x806c54, 'timber'),
    ...[0.12, 0.45].map((x) => box(x, -0.47, 0, 0.04, 0.04, 0.48, iron)),
    tube(point(spindle.x, spindle.y, 0), spindle, 0.026, iron),
    tube(spindle, handle, 0.024, iron),
    tube(handle, point(handle.x, handle.y, 1.13), 0.029, 0x614738, 'timber'),
  ];
}

function steps(s: number) {
  return [
    ...[0, 1].map((i) =>
      box(
        -0.02,
        s * (1.31 - i * 0.245) - 0.167,
        0.64 + i * 0.305,
        0.78,
        0.334,
        0.045,
        black,
        'iron',
      ),
    ),
    ...[0.065, 0.655].flatMap((x) => [
      tube(point(x, s * 1.23, 0.64), point(x, s * 1.03, 0.96), 0.022, iron),
      tube(point(x, s * 1.03, 0.96), point(x, s * 1.08, 1.25), 0.022, iron),
    ]),
  ];
}

const start = (half: number) => half - 0.6;
export const shortStep = (half: number) =>
  point(start(half) + 0.37, 1.31, 0.685);

function guards(s: number) {
  const at = (y: number, z: number) => point(0.82, s * y, z);
  const edge = 0.61 + s * shelterOffset;
  return [
    box(
      0.744,
      s > 0 ? edge : -1.185,
      0.02,
      0.04,
      1.185 - edge,
      0.85,
      red,
      'coachPaint',
    ),
    ...[edge + 0.02, 1.165].map((y) =>
      box(0.727, s * y - 0.027, 0, 0.078, 0.054, 0.89, 0x71372c),
    ),
    tube(at(0, 0.915), at(1.19, 0.915), 0.019, iron),
    tube(at(1.19, 0), at(1.19, 0.915), 0.021, iron),
    tube(
      point(cabLength, s * (edge - 0.05), 0.915),
      at(edge - 0.05, 0.915),
      0.024,
      iron,
    ),
  ];
}

function platform() {
  return [
    box(-0.1, -1.25, -0.08, 0.94, 2.5, 0.06, black),
    box(-0.1, -1.24, -0.02, 0.94, 2.48, 0.02, black, 'iron'),
  ];
}

function brakeman(x: number) {
  const stand = point(cabLength / 2, 0.39);
  const dx = handle.x - stand.x,
    dy = handle.y - stand.y;
  const mount = brakeCabInterior(
    'short:brake-shelter-interior',
    'short',
    point(x + stand.x, shelterOffset + stand.y, deck),
    Math.atan2(dy, dx),
    point(Math.hypot(dx, dy), 0, handle.z + 0.06),
  );
  return { ...mount, shapes: [] };
}

export function shortCab(half: number): Part[] {
  const x = start(half);
  const origin = point(x, shelterOffset, deck);
  const base = point(x, 0, deck);
  return [
    part('brake-platform', platform(), base),
    part('steps', sides.flatMap(steps), point(x)),
    part('brake-shelter-walls', openWalls(), origin),
    part('wind-guards', sides.flatMap(guards), base),
    part('brake-shelter-roof', openRoof(), origin),
    part('brake-shelter-fittings', controls(), origin),
    brakeman(x),
  ];
}
