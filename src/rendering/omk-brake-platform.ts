import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';
import { omkBrakeCover, omkCabLowerEnd } from './omk-brake-cover';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { omkPart } from './omk-geometry';

export function omkBrakePlatform(cab: boolean, roof = omkCabRoof) {
  return [
    omkPart('brake-platform', platform(cab)),
    omkPart('hand-brake', handBrake()),
    ...(cab
      ? [
          omkPart('brake-cab', cabin()),
          omkBrakeCover(),
          omkPart('brake-cab-roof', roof()),
          brakeCabInterior(
            'omk:brake-cab-interior',
            'omk',
            point(3.66, 0, 1.755),
          ),
        ]
      : []),
  ];
}
function platform(cab: boolean) {
  return [
    box(3.35, -0.8, 1.67, 0.79, 1.6, 0.08, 0x5c5542, 'timber'),
    ...[-1, 1].flatMap((side) => access(side)),
    ...[-0.74, 0.74].map((y) =>
      tube(point(4.05, y, 1.74), point(4.05, y, 2.67), 0.027, 0x3e463a),
    ),
    ...endRail(cab),
    ...[-0.55, 0.55].map((y) =>
      box(3.88, y - 0.04, 1.18, 0.08, 0.08, 0.49, 0x3e463a),
    ),
  ];
}
function endRail(cab: boolean) {
  const spans = cab
    ? [
        [-0.74, -0.33],
        [0.33, 0.74],
      ]
    : [[-0.74, 0.74]];
  return spans.map(([a, b]) =>
    tube(point(4.05, a, 2.67), point(4.05, b, 2.67), 0.025, 0x3e463a),
  );
}
function access(side: number) {
  return [
    ...[1.16, 1.4, 1.63].map((z, i) =>
      box(
        3.49,
        side * (1.36 - i * 0.24) - 0.12,
        z,
        0.48,
        0.24,
        0.045,
        0x505648,
      ),
    ),
    ...[3.48, 3.96].map((x) =>
      tube(
        point(x, side * 0.65, 1.68),
        point(x, side * 1.48, 1.02),
        0.023,
        0x3c4537,
      ),
    ),
    ...accessRail(side),
  ];
}
function accessRail(side: number) {
  return [
    tube(
      point(3.96, side * 0.73, 2.6),
      point(3.96, side * 1.36, 1.94),
      0.024,
      0x3d4739,
    ),
    tube(
      point(3.96, side * 1.36, 1.94),
      point(3.96, side * 1.36, 1.17),
      0.024,
      0x3d4739,
    ),
  ];
}
function handBrake() {
  const center = point(4.02, 0, 2.65),
    radius = 0.19;
  return [
    tube(point(4.02, 0, 1.13), center, 0.024, 0x454d3f),
    ...Array.from({ length: 16 }, (_, i) =>
      tube(
        wheelPoint((i * Math.PI) / 8),
        wheelPoint(((i + 1) * Math.PI) / 8),
        0.017,
        0x465040,
      ),
    ),
    ...[0, Math.PI / 2].map((a) =>
      tube(
        point(center.x - Math.cos(a) * radius, -Math.sin(a) * radius, center.z),
        point(center.x + Math.cos(a) * radius, Math.sin(a) * radius, center.z),
        0.014,
        0x465040,
      ),
    ),
  ];
}
const wheelPoint = (angle: number) =>
  point(4.02 + Math.cos(angle) * 0.19, Math.sin(angle) * 0.19, 2.65);
function cabin() {
  return [
    ...[-1, 1].flatMap((side) => cabinSide(side)),
    ...[3.28, 4.06].flatMap((x) => cabinEnd(x)),
    ...[-0.6, 0.56].flatMap((y) =>
      [3.27, 4.06].map((x) => box(x, y, 1.74, 0.04, 0.045, 1.97, 0x754733)),
    ),
  ];
}
function cabinSide(side: number) {
  const y = side * 0.58 - 0.03;
  return [
    box(3.29, y, 1.77, 0.79, 0.06, 1.08, 0x925c45, 'wagonCabWood'),
    box(3.29, y, 3.45, 0.79, 0.06, 0.23, 0x925c45, 'wagonCabWood'),
    ...[3.29, 3.91].map((x) =>
      box(x, y, 2.85, 0.17, 0.06, 0.6, 0x925c45, 'wagonCabWood'),
    ),
    ...brakeCabGlass(point(3.46, side * 0.58, 2.85), 0.45, 0.6, 'y'),
    ...[2.85, 3.425].map((z) =>
      box(3.44, side * 0.615 - 0.0125, z, 0.49, 0.025, 0.025, 0x6e4532),
    ),
    box(3.44, y + side * 0.035, 3.13, 0.49, 0.025, 0.035, 0x6e4532),
    ...[3.34, 4.0].map((x) =>
      box(x, y + side * 0.04, 1.8, 0.03, 0.02, 1.83, 0x6e4532),
    ),
    tube(
      point(3.97, side * 0.64, 2.5),
      point(3.97, side * 0.64, 2.67),
      0.014,
      0x454b3b,
    ),
  ];
}
function cabinEnd(x: number) {
  return [
    ...omkCabLowerEnd(x),
    box(x, -0.58, 3.45, 0.055, 1.16, 0.23, 0x925c45, 'wagonCabWood'),
    ...[-0.58, 0.23].map((y) =>
      box(x, y, 2.87, 0.055, 0.35, 0.58, 0x925c45, 'wagonCabWood'),
    ),
    ...brakeCabGlass(point(x + 0.025, -0.23, 2.87), 0.46, 0.58, 'x'),
    box(x - 0.01, -0.25, 3.13, 0.075, 0.5, 0.035, 0x6e4532),
  ];
}
export function omkCabRoof(start = 3.18, end = 4.18, radius = 0.68) {
  return Array.from({ length: 8 }, (_, i) => {
    const y = -radius + (i * radius) / 4,
      next = y + radius / 4;
    const height = (v: number) => 3.7 + 0.11 * (1 - (v / radius) ** 2);
    return surface(
      [
        point(start, y, height(y)),
        point(end, y, height(y)),
        point(end, next, height(next)),
        point(start, next, height(next)),
      ],
      0x89938f,
      'wagonRoof',
    );
  });
}

const felt = 0x494e49;
const edge = (x: number, y: number, d = 0) =>
  point(x, y, 3.715 + 0.085 * (1 - (y / 0.61) ** 2) - d);
function roofEnd(x: number, a: number, b: number) {
  const bottom = [point(x, a, 3.68), point(x, b, 3.68)];
  if (b < 0.61) bottom.push(edge(x, b, 0.035));
  if (a > -0.61) bottom.push(edge(x, a, 0.035));
  const rim = [edge(x, a), edge(x, b), edge(x, b, 0.035), edge(x, a, 0.035)];
  return [surface(rim, felt), surface(bottom, 0x925c45, 'wagonCabWood')];
}
function roofStrip(i: number) {
  const a = (i - 4) * 0.1525,
    b = (i - 3) * 0.1525;
  const sheet = (d: number) => [
    edge(3.405, a, d),
    edge(4.115, a, d),
    edge(4.115, b, d),
    edge(3.405, b, d),
  ];
  return [
    surface(sheet(0), felt, 'wagonRoof'),
    surface(sheet(0.035).reverse(), 0x594a39),
    ...[3.405, 4.115].flatMap((x) => roofEnd(x, a, b)),
  ];
}
export function a1CabRoof() {
  const strips = Array.from({ length: 8 }, (_, i) => roofStrip(i));
  return [
    ...strips.flat(),
    ...[-0.61, 0.61].map((y) =>
      surface(
        [
          edge(3.405, y),
          edge(4.115, y),
          edge(4.115, y, 0.035),
          edge(3.405, y, 0.035),
        ],
        felt,
      ),
    ),
  ];
}
