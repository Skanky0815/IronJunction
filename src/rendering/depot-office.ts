import { createLegends, SIGN_BIAS } from './lettering/lettering';
import type { ModelLayer } from './model-layer';
import { HEIGHT_SLANT, point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { stationWindow } from './station-windows';
import { brick, depotPart, depotShell } from './depot-masonry';
import { greenDoor, transom } from './depot-openings';

const house = {
  halfWidth: 4.3,
  halfDepth: 3.2,
  eave: 7.96,
  rise: 1.13,
  chimneyX: -1.6,
};
const iron = 0x34362f;
const bays = [-2.72, 0, 2.72];

function frieze() {
  const { halfWidth: x, halfDepth: y } = house;
  const ledge = (r: number, z: number, h: number) =>
    box(-x - r, -y - r, z, 2 * (x + r), 2 * (y + r), h, brick, 'hutBrick');
  return depotPart('frieze', [
    ledge(0.06, 4.2, 0.09),
    ledge(0.035, 4.29, 0.17),
    ledge(0.115, 4.46, 0.1),
    ...[-1, 1].flatMap((s) => [
      ...friezePattern(s * (y + 0.042), 32, false),
      ...friezePattern(s * (x + 0.042), 24, true),
    ]),
  ]);
}

function friezePattern(offset: number, count: number, end: boolean) {
  const p = (u: number, z: number) =>
    end ? point(offset, u, z) : point(u, offset, z);
  return Array.from({ length: count }, (_, i) => {
    const a = (i - (count - 1) / 2) * 0.26 - 0.058,
      b = a + 0.116;
    return surface([p(a, 4.3), p(b, 4.3), p(b, 4.45), p(a, 4.45)], 0x602f24);
  });
}

function nameplate(side: number, yaw: number) {
  return depotPart(
    'sign:' + side,
    [
      box(-1.28, 0, 3.64, 2.56, 0.09, 0.42, 0xe9dbb9, 'stationPaint'),
      box(
        -1.245,
        0.09,
        3.675,
        2.49,
        0.025,
        0.35,
        0x193e36,
        'platformGreenWood',
      ),
    ],
    point(0, side * 3.21),
    yaw,
  );
}

function facade(side: number) {
  const yaw = side === 1 ? 0 : Math.PI;
  const window = (x: number, upper: boolean) =>
    depotPart(
      (upper ? 'upper:' : 'lower:') + side + ':' + x,
      stationWindow(upper ? 0.93 : 1.07, upper ? 5.02 : 1.29, false, 1.98),
      point(x, side * 3.21),
      yaw,
    );
  return [
    ...bays.map((x) => window(x, true)),
    ...bays
      .filter((x) => side < 0 || x !== bays[0])
      .map((x) => window(x, false)),
    nameplate(side, yaw),
  ];
}

function cellar(x: number) {
  return depotPart(
    'cellar:' + x,
    [
      box(-0.74, 0, 0, 1.48, 0.62, 0.1, 0x837969, 'platformStone'),
      box(-0.64, 0.03, 0.1, 1.28, 0.49, 0.01, iron),
      ...Array.from({ length: 10 }, (_, i) =>
        box(-0.59 + i * 0.128, 0.03, 0.11, 0.037, 0.49, 0.025, 0x766e5f),
      ),
    ],
    point(x, 3.2, 0.04),
  );
}

function porchLamp() {
  const p = (y: number, z: number) => point(0, y, z);
  return [
    box(-0.083, 0, 3.27, 0.166, 0.085, 0.26, iron, 'platformIron'),
    tube(p(0.08, 3.37), p(0.23, 3.58), 0.035, iron),
    tube(p(0.23, 3.58), p(0.49, 3.58), 0.035, iron),
    tube(p(0.49, 3.58), p(0.49, 3.46), 0.035, iron),
    tube(p(0.49, 3.46), p(0.49, 3.39), 0.18, iron, 'platformIron'),
    tube(p(0.49, 3.39), p(0.49, 3.22), 0.095, 0xffedc4, 'lampGlass'),
  ];
}

function entrance() {
  return [
    depotPart(
      'entrance',
      [...greenDoor(1.38, 2.68, 'office'), ...porchLamp()],
      point(bays[0], 3.21, 0.46),
    ),
    depotPart('transom', transom(), point(bays[0], 3.21, 2.82)),
    depotPart(
      'steps',
      [0, 1, 2].map((i) =>
        box(
          -1.04 + 0.08 * i,
          0,
          0.14 * i,
          2.08 - 0.16 * i,
          1.14 - 0.32 * i,
          0.14,
          0xb7ac94,
          'platformStone',
        ),
      ),
      point(bays[0], 3.2, 0.04),
    ),
  ];
}

export function depotOffice(): Part[] {
  return [
    ...depotShell(house),
    frieze(),
    ...facade(1),
    ...facade(-1),
    ...entrance(),
    cellar(0),
    cellar(2.72),
  ];
}
export function depotOfficeSigns(layer: ModelLayer, angle: number) {
  const signs = createLegends(layer);
  for (const s of [-1, 1])
    signs.add(
      {
        text: 'LOKLEITUNG',
        fill: 0xfff0cc,
        font: 'bold',
        letterSpacing: 2,
        anchor: [0.5, 0.5],
      },
      {
        anchor: point(0, s * 3.33, 3.85),
        along: s > 0 ? 0 : Math.PI,
        kx: 0.009,
        kz: 0.007 / HEIGHT_SLANT,
        bias: SIGN_BIAS,
      },
    );
  signs.mount(angle);
}
