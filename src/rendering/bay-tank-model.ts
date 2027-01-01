import type { BayTank } from '../shared/bay-tanks';
import { point, placeAssembly, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { endFittings } from './goods-wagon-frame';
import { tankShells } from './bay-tank-body';

const grain = 'wagonGreenWood';
const sides = [-1, 1],
  metal = 0x202423,
  pipe = 0xbac2c5,
  wood = 0x365d44,
  deck = 1.157,
  outlet = -2.72;
const beam = 3.462;
const stepAnchor = (end: number, side: number) =>
  point(end * 3.13, side * 1.325, 0.55);
function part(id: string, shapes: Part['shapes'], x = 0): Part {
  return { id: 'kessel:bay-' + id, parent: 'kessel', origin: point(x), shapes };
}
export function bayTankAnchors(t: BayTank) {
  const a: Record<string, Vec3> = {
    outlet: point(outlet, 0, 0.81),
    dome: point(t.centers[0], 0, t.cab ? 2.939 : 3.002),
  };
  if (t.cab) a.brakemanStand = point(3.045, 0, deck);
  else a['dome:2'] = point(t.centers[1], 0, 3.002);
  for (const e of sides) {
    const x = e * beam,
      axle = (e * t.axleBase) / 2;
    a['coupling:' + e] = point(x + e * 0.45, 0, 1.04);
    a['couplingTrigger:' + e] = point((e * t.length) / 2, 0, 1.04);
    a['tail:round:' + e] = point(x + e * 0.53, -e * 0.875, 1.1);
    a['axle:' + e] = point(axle, 0, 0.5);
    a['shunter:' + e] = stepAnchor(e, e);
    a['work:' + e] = point(outlet, e * 2.15);
    a['outlet:' + e] = point(outlet, e * 1.39, 0.81);
    for (const s of sides) {
      a['buffer:' + e + ':' + s] = point((e * t.length) / 2, s * 0.875, 1.04);
      a['wheel:' + e + ':' + s] = point(axle, s * 0.75);
      a['tail:' + e + ':' + s] = point(x, s * 1.19, 1.65);
    }
  }
  return a;
}
function steps(end: number, side: number) {
  const { x, y, z } = stepAnchor(end, side);
  const inner = side * 1.16;
  return part(
    'steps:' + end + ':' + side,
    [
      box(-0.2, y - 0.125, z - 0.042, 0.4, 0.25, 0.042, 0x53544a),
      box(-0.2, side * 1.272 - 0.116, 0.81, 0.4, 0.232, 0.042, 0x53544a),
      ...sides.flatMap((s) => {
        const u = s * 0.15;
        const foot = point(u, inner, z - 0.056);
        return [
          tube(point(u, inner, 1.065), foot, 0.021, metal),
          tube(foot, point(u, side * 1.415, foot.z), 0.021, metal),
          tube(
            point(u, inner, 0.795),
            point(u, side * 1.36, 0.795),
            0.021,
            metal,
          ),
        ];
      }),
    ],
    x,
  );
}
function frame() {
  return [
    part('frame', [
      box(-3.5, -1.23, 1.11, 7, 2.46, deck - 1.11, 0x393a35, 'wagonWhite'),
      ...sides.flatMap((s) => [
        box(-beam, 1.1 * s - 0.075, 0.922, 2 * beam, 0.15, 0.188, metal),
        box(-beam, 1.1 * s - 0.094, 0.922, 2 * beam, 0.188, 0.032, 0x313431),
        box(-beam, 1.1 * s - 0.094, 1.085, 2 * beam, 0.188, 0.025, 0x313431),
        box(s * 1.825 - 0.08, -1.1, 0.94, 0.16, 2.2, 0.17, metal),
      ]),
    ]),
    ...sides.map((e) =>
      part(
        'end:' + e,
        [
          ...endFittings(e, false, false),
          ...sides.map((s) =>
            tube(
              point(0, s * 1.19, 1.15),
              point(0, s * 1.19, 1.65),
              0.029,
              metal,
            ),
          ),
        ],
        beam * e,
      ),
    ),
  ];
}
const roofBase = 3.064,
  roofSkin = 0.035,
  roofPaint = 0x838581;
function roofPoint(x: number, y: number, d: number) {
  const rise = 3.212 - roofSkin - roofBase;
  return point(x, y, roofBase + rise * (1 - (y / d) ** 2));
}
function roofStrip(x: number, d: number, a: number, b: number) {
  const lower = [
    roofPoint(-x, a, d),
    roofPoint(x, a, d),
    roofPoint(x, b, d),
    roofPoint(-x, b, d),
  ];
  const upper = lower.map((p) => point(p.x, p.y, p.z + roofSkin));
  return [
    surface(upper, roofPaint, 'wagonRoof'),
    surface([lower[1], lower[2], upper[2], upper[1]], roofPaint),
    surface([lower[3], lower[0], upper[0], upper[3]], roofPaint),
    surface(lower.reverse(), wood),
  ];
}
function roof(w: number, d: number) {
  const x = w / 2 + 0.047,
    edge = d + 0.055;
  const ys = Array.from({ length: 17 }, (_, i) => d * ((i - 8) / 8));
  const span = [-edge, ...ys, edge];
  const gable = (end: number) => ys.map((y) => roofPoint((end * w) / 2, y, d));
  const eave = (y: number) => {
    const a = roofPoint(-x, y, d),
      b = roofPoint(x, y, d);
    return [a, b, point(x, y, b.z + roofSkin), point(-x, y, a.z + roofSkin)];
  };
  return [
    ...span.slice(1).flatMap((b, i) => roofStrip(x, d, span[i], b)),
    surface(eave(-edge), roofPaint),
    surface(eave(edge).reverse(), roofPaint),
    surface(gable(-1), wood, grain),
    surface(gable(1).reverse(), wood, grain),
  ];
}
function sideWall(w: number, d: number, s: number, pump: boolean) {
  const y = s * (d - 0.03),
    h = 2.27,
    window = w - 0.31;
  return [
    box(-w / 2, y - 0.03, deck, w, 0.06, h - deck, wood, grain),
    box(-w / 2, y - 0.03, 2.86, w, 0.06, roofBase - 2.86, wood, grain),
    ...sides.map((e) =>
      box(
        (e * (w - 0.155)) / 2 - 0.0775,
        y - 0.03,
        h,
        0.155,
        0.06,
        0.59,
        wood,
        grain,
      ),
    ),
    ...brakeCabGlass(point(-window / 2, y, h), window, 0.59, 'y'),
    ...windowFrame(window, d, s, pump),
    tube(
      point(w / 2 - 0.09, s * (d + 0.03), 1.93),
      point(w / 2 - 0.09, s * (d + 0.03), 2.1),
      0.015,
      metal,
    ),
  ];
}
function windowFrame(window: number, d: number, s: number, pump: boolean) {
  const h = 2.27;
  return [
    ...sides.map((e) =>
      box(
        e * (window / 2 + 0.02) - 0.02,
        s * d - 0.016,
        h - 0.04,
        0.04,
        0.032,
        0.67,
        metal,
      ),
    ),
    ...[2.23, 2.86].map((z) =>
      box(-window / 2, s * d - 0.016, z, window, 0.032, 0.04, metal),
    ),
    ...(pump
      ? Array.from({ length: 6 }, (_, i) =>
          box(-0.25 + i * 0.1, s * d - 0.009, h, 0.018, 0.018, 0.59, metal),
        )
      : [box(-window / 2, s * d - 0.014, 2.55, window, 0.028, 0.038, wood)]),
  ];
}
function house(pump: boolean) {
  const w = pump ? 0.98 : 0.84,
    d = pump ? 1.19 : 0.64,
    x = pump ? -2.965 : 3.045;
  const id = pump ? 'pump' : 'cab';
  return [
    part(
      id,
      [
        ...sides.flatMap((s) => sideWall(w, d, s, pump)),
        ...sides.flatMap((s) => endWall((s * w) / 2 - 0.03, d, pump)),
      ],
      x,
    ),
    part(id + '-roof', roof(w, d), x),
  ];
}
function endWall(x: number, d: number, pump: boolean) {
  const y = d - 0.06;
  if (pump)
    return [box(x - 0.03, -y, deck, 0.06, 2 * y, roofBase - deck, wood, grain)];
  return [
    box(x - 0.03, -y, deck, 0.06, 2 * y, 2.26 - deck, wood, grain),
    box(x - 0.03, -y, 2.86, 0.06, 2 * y, roofBase - 2.86, wood, grain),
    ...[-y, 0.24].map((a) =>
      box(x - 0.03, a, 2.26, 0.06, y - 0.24, 0.6, wood, grain),
    ),
    ...brakeCabGlass(point(x, -0.24, 2.26), 0.48, 0.6, 'x'),
  ];
}
function fittings(t: BayTank) {
  const x = t.centers.at(-1)!;
  return part('pump-pipes', [
    tube(point(outlet, -1.39, 0.81), point(outlet, 1.39, 0.81), 0.056, metal),
    tube(point(outlet, 0, 0.81), point(outlet, 0, 2.84), 0.058, pipe),
    tube(point(outlet, -0.32, 2.84), point(x, -0.32, 2.84), 0.032, pipe),
    tube(point(outlet, 0, 2.84), point(outlet, -0.32, 2.84), 0.032, pipe),
    ...t.centers.map((c) =>
      tube(point(c, -0.32, 2.84), point(c, -0.32, 2.67), 0.038, pipe),
    ),
    ...sides.map((s) =>
      tube(
        point(outlet, s * 1.31, 0.81),
        point(outlet, s * 1.39, 0.81),
        0.093,
        metal,
      ),
    ),
  ]);
}
function platformRail() {
  return part('platform-rail', [
    ...sides.flatMap((s) => [
      tube(
        point(3.15, s * 1.16, deck),
        point(3.15, s * 1.16, 2.08),
        0.029,
        metal,
      ),
      tube(
        point(3.15, s * 1.16, 2.08),
        point(2.74, s * 1.16, 2.84),
        0.024,
        metal,
      ),
    ]),
    tube(point(2.74, -1.16, 2.84), point(2.74, 1.16, 2.84), 0.026, metal),
    tube(point(3.14, -1.16, 2.08), point(3.14, 1.16, 2.08), 0.026, metal),
  ]);
}
function brakeEnd(t: BayTank) {
  if (!t.cab) return [platformRail()];
  const rail = part('rail', [
    tube(point(0.86, 0, 2.69), point(0.86, 0, 3.124), 0.021, pipe),
    tube(point(0.86, 0, 3.124), point(2.13, 0, 3.124), 0.021, pipe),
    tube(point(2.13, 0, 3.124), point(2.13, 0, 2.69), 0.021, pipe),
    tube(point(2.13, 0, 3.124), point(2.63, 0, 2.51), 0.021, pipe),
    tube(point(3.35, 0, 0.86), point(3.35, 0, 2.05), 0.038, metal),
    tube(point(3.35, -0.17, 2.05), point(3.35, 0.17, 2.05), 0.023, metal),
  ]);
  return [
    ...house(false),
    rail,
    brakeCabInterior('kessel:bay-interior', 'kessel', point(3.045, 0, deck)),
  ];
}
export function placedBayTank(
  t: BayTank,
  angle = 0,
  phase = 0,
  hose: Part['shapes'] = [],
) {
  const parts: Part[] = [
    {
      id: 'kessel',
      origin: point(),
      yaw: angle,
      shapes: [],
      anchors: bayTankAnchors(t),
    },
    ...frame(),
    ...sides.flatMap((e) => sides.map((s) => steps(e, s))),
    ...tankShells(t),
    ...house(true),
    fittings(t),
    ...brakeEnd(t),
    ...wagonRunningGear(t.axleBase, t.braked, phase).map((p) => ({
      ...p,
      id: p.id.replace(/^[^:]+:/, 'kessel:'),
      parent: 'kessel',
    })),
    ...(hose.length ? [part('hose', hose)] : []),
  ];
  return placeAssembly({ id: 'kessel', parts }, {});
}
