import { CAB_FLOOR, CAB_INSIDE, paintedInside } from './cab-interior';
import { point, type Vec3 } from './modular/assembly';
import { t3OvalWindow } from './t3-oval-window';
import { ovalSunshade, SUNSHADE_REACH } from './cab-sunshade';
import { box, surface, tube } from './platform-primitives';
import { S9, s9Part } from './s9-spec';

const HALF = 1.38;
const BOTTOM = 1.55;
const EAVE = 3.6;
const WINDOWS = [
  [-1.89, -1.51],
  [-1.36, -0.96],
];

export function s9Cab() {
  return [
    s9Part('cab-sides', [-1, 1].flatMap(side)),
    s9Part('cab-front', [-1, 1].flatMap(front)),
    s9Part('cab-roof', roof()),
    s9Part('cab-lantern', lantern()),
    s9Part('cab-floor', floor()),
    s9Part('cab-doors', [-1, 1].flatMap(door)),
    s9Part('whistle', [
      tube(
        point(S9.cabFront + 0.15, 0.12, 3.55),
        point(S9.cabFront + 0.15, 0.12, 3.92),
        0.035,
        S9.brass,
      ),
    ]),
  ];
}

function floor() {
  const length = S9.cabFront - S9.cabRear,
    z = S9.cabFloorZ - 0.04;
  return [
    box(
      S9.cabRear,
      -HALF,
      z,
      length,
      HALF * 2,
      0.04,
      CAB_FLOOR,
      'platformWood',
    ),
  ];
}

function side(s: number) {
  const [[a, b], [c, d]] = WINDOWS,
    low = 2.74,
    high = 3.4;
  const inside = s > 0 ? 'yMin' : 'yMax';
  const wall = (x0: number, x1: number, z0: number, z1: number) =>
    paintedInside(
      [box(x0, s * HALF - 0.02, z0, x1 - x0, 0.04, z1 - z0, S9.green)],
      inside,
    )[0];
  return [
    wall(S9.cabRear, S9.cabFront, BOTTOM, low),
    wall(S9.cabRear, S9.cabFront, high, EAVE),
    wall(S9.cabRear, a, low, high),
    wall(b, S9.cabFront, low, high),
    box(c, s * (HALF + 0.026) - 0.005, low, d - c, 0.01, high - low, S9.glass),
    ...WINDOWS.flatMap(([e, f]) =>
      [e - 0.04, f].map((x) =>
        box(x, s * (HALF + 0.032) - 0.006, 2.7, 0.04, 0.012, 0.74, S9.black),
      ),
    ),
  ];
}

function front(s: number) {
  const x = S9.cabFront;
  const arc = Array.from({ length: 9 }, (_, i) => {
    const y = (s * HALF * i) / 8;
    return point(x, y, roofHeight(y));
  });
  const outline = [point(x, s * HALF, S9.deckZ), point(x, 0, S9.deckZ), ...arc];
  return [
    surface(s < 0 ? outline : [...outline].reverse(), S9.green),
    surface(
      (s < 0 ? [...outline].reverse() : outline).map((p) => ({
        ...p,
        x: x - 0.01,
      })),
      CAB_INSIDE,
    ),
    ...frontWindow(point(x, s * 0.85, 3.3)),
    box(
      x - 0.02,
      s > 0 ? 0.84 : -HALF,
      BOTTOM,
      0.02,
      HALF - 0.84,
      S9.deckZ - BOTTOM,
      S9.green,
    ),
  ];
}

function frontWindow(center: Vec3) {
  return [
    ...t3OvalWindow(center.x + 0.04, center.y, center.z).map((shape) =>
      shape.kind === 'surface' ? { ...shape, alpha: undefined } : shape,
    ),
    ...sunshade(center.x + 0.08, center),
  ];
}

function sunshade(base: number, center: Vec3) {
  const scale = 0.15 / (0.035 + SUNSHADE_REACH),
    pull = (p: Vec3) => point(base + (p.x - base) * scale, p.y, p.z);
  return ovalSunshade(base, center.y, center.z, S9.green).map((shape) =>
    shape.kind === 'surface'
      ? { ...shape, points: shape.points.map(pull) }
      : shape.kind === 'tube'
        ? { ...shape, from: pull(shape.from), to: pull(shape.to) }
        : shape,
  );
}

function roofHeight(y: number) {
  return EAVE + 0.36 * (1 - (y / HALF) ** 2);
}

function roof() {
  const steps = 10,
    half = HALF;
  return Array.from({ length: steps }, (_, i) => {
    const a = -half + (i * 2 * half) / steps,
      b = a + (2 * half) / steps;
    const p = (x: number, y: number): Vec3 => point(x, y, roofHeight(y));
    return surface(
      [
        p(S9.roofRear, a),
        p(roofFront(), a),
        p(roofFront(), b),
        p(S9.roofRear, b),
      ],
      S9.roof,
    );
  });
}

function roofFront() {
  return S9.cabFront;
}

function lantern() {
  return [
    box(S9.cabFront - 1.45, -0.3, 3.9, 1.45, 0.6, 0.2, S9.black),
    box(S9.cabFront - 1.5, -0.36, 4.1, 1.5, 0.72, 0.05, S9.black),
  ];
}

function door(s: number) {
  const y = s * HALF - 0.02,
    from = S9.roofRear + 0.02,
    length = S9.cabRear - from;
  return [
    ...paintedInside(
      [box(from, y, BOTTOM + 0.05, length, 0.04, 1.2, S9.green)],
      s > 0 ? 'yMin' : 'yMax',
    ),
    tube(
      point(from + 0.08, s * (HALF + 0.04), 2.1),
      point(from + 0.2, s * (HALF + 0.04), 2.1),
      0.018,
      S9.brass,
    ),
  ];
}
