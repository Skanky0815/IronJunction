import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityLayouts, cityExtension } from './t11-layout';
import {
  cabExtension,
  cityOffsets,
  citySand,
  T51_DROP,
} from '../shared/t11-geometry';
import { wannseeDeckZ, wannseeLampLift } from './t11-lamps';
import { cabCorner } from './t51-model';
import { berlinBoiler } from './t51-boiler';
import { t11CabRoof } from './t11-cab-roof';
import { lining } from './prussian-tank-lining';
import { panelContour } from './prussian-panel';
import { extrude } from './t11-tank-body';
import { CAB_GLASS_ALPHA } from './p8-cab-front';

const g = cityLayouts.t52;
const d = cityExtension('t52');
const extra = cabExtension('t52');
const rear = c.cabRear - d - extra;
const front = -2.04;
const center = (g.leadingAxle + g.bogieRear) / 2;
export const wannseePivot = p(center, 0, 0.84);
export function wannseeTruck() {
  return t11Part('leading-truck', [
    tube(p(center, 0, 0.49), p(center, 0, 1.08), 0.19, c.darkRed),
    box(center - 0.28, -0.61, 0.48, 0.56, 1.22, 0.13, c.red),
    ...[-1, 1].flatMap((s) => [
      box(g.bogieRear - 0.26, s * 0.54 - 0.075, 0.32, 2.62, 0.15, 0.25, c.red),
      box(
        g.bogieRear - 0.22,
        s * 0.54 - 0.075,
        0.25,
        2.54,
        0.15,
        0.07,
        c.darkRed,
      ),
    ]),
    ...[g.bogieRear, g.leadingAxle].flatMap((x) => [
      tube(p(x, -0.86, 0.4), p(x, 0.86, 0.4), 0.065, c.darkRed),
      ...[-1, 1].flatMap((s) => [
        box(x - 0.17, s * 0.55 - 0.095, 0.32, 0.34, 0.19, 0.3, c.red),
        box(x - 0.37, s * 0.55 - 0.075, 0.62, 0.74, 0.15, 0.09, c.darkRed),
        box(x - 0.26, s * 0.55 - 0.075, 0.71, 0.52, 0.15, 0.065, c.red),
      ]),
    ]),
  ]);
}
export function wannseeDeck() {
  const z = wannseeDeckZ;
  const nose = c.frameFront + 0.08;

  return [
    t11Part('front-apron', [
      box(3.8, -1.27, z - 0.04, nose - 3.8, 2.54, 0.04, c.black),
      box(
        nose - 0.16,
        -1.27,
        c.frontBufferBeamTopZ,
        0.16,
        2.54,
        z - 0.04 - c.frontBufferBeamTopZ,
        c.black,
      ),
    ]),
    ...[-1, 1].map(wannseeBoard),
  ];
}
function wannseeBoard(s: number) {
  const z = wannseeDeckZ;
  const nose = c.frameFront + 0.08;
  const start = c.frameRear;
  return t11Part('running-board:0:' + s, [
    box(start, s * 1.285 - 0.015, z - 0.1, nose - start, 0.03, 0.1, c.black),
    box(start, s * 1.125 - 0.145, z - 0.04, 3.8 - start, 0.29, 0.04, c.black),
    box(0.1, s * 0.815 - 0.165, z - 0.04, 3.7, 0.33, 0.04, c.black),
  ]);
}
function cabFloor() {
  const span = front - rear;
  return t11Part('cab-floor', [
    box(rear, -0.65, 1.365, span, 1.3, 0.035, c.black),
    ...[-1, 1].flatMap((s) => [
      box(rear, s * 0.815 - 0.165, 1.65, span, 0.33, 0.04, c.black),
      ...[0.65, 0.95].map((y) =>
        box(rear, s * (y + 0.015) - 0.015, 1.4, span, 0.03, 0.25, c.black),
      ),
    ]),
  ]);
}
export function wannseeFrame() {
  const end = c.frameFront + d;
  return t11Part('frame', [
    ...[-1, 1].flatMap((s) => [
      box(-end, s * 0.58 - 0.07, 0.9, end + 4.08, 0.14, 0.465, c.red),
      box(4.08, s * 0.58 - 0.07, 0.77, end - 4.08, 0.14, 0.59, c.red),
      box(-end, s * 0.58 - 0.07, 0.41, end + 1.12, 0.14, 0.49, c.red),
      tube(p(-2.22, s * 1.03, 1.16), p(-1.54, s * 1.03, 1.16), 0.14, c.red),
      ...[-2.15, -1.65].map((x) =>
        box(x, s * 1.03 - 0.06, 1.25, 0.06, 0.12, 0.12, c.darkRed),
      ),
    ]),
    ...[...g.axles, center, 4.0].map((x) =>
      box(x - 0.08, -0.66, 1, 0.16, 1.32, 0.26, c.darkRed),
    ),
    box(-end - 0.08, -1.29, 0.9, 0.16, 2.58, 0.28, c.red),
  ]);
}
const tankProfile: [number, number][] = [
  [front, 1.82],
  [3.62, 1.82],
  [3.62, 2.43],
  [1.53, 2.66],
  [front, 2.66],
];
function tankShell(y: number) {
  return [
    ...extrude(tankProfile, y, 0.65, c.green),
    box(front, y, 1.65, 0.53 - front, 0.65, 0.17, c.green),
    box(front, y > 0 ? 0.98 : -1.24, 1.4, 0.53 - front, 0.26, 0.25, c.green),
    ...[
      [1.23, 2.72],
      [3.32, 3.62],
    ].map(([x, end]) => box(x, y, 1.4, end - x, 0.65, 0.42, c.green)),
    ...extrude(
      [
        [front, 2.66],
        [1.53, 2.66],
        [3.62, 2.43],
        [3.62, 2.47],
        [1.53, 2.7],
        [front, 2.7],
      ],
      y - 0.02,
      0.69,
      c.green,
    ),
  ];
}
const border = [
  [front + 0.1, 1.59],
  [front + 0.18, 1.51],
  [0.36, 1.51],
  [0.43, 1.58],
  [0.43, 1.84],
  [0.51, 1.93],
  [1.25, 1.93],
  [1.33, 1.85],
  [1.33, 1.51],
  [2.62, 1.51],
  [2.62, 1.85],
  [2.7, 1.93],
  [3.49, 1.93],
  [3.49, 2.33],
  [1.5, 2.55],
  [front + 0.17, 2.55],
  [front + 0.1, 2.48],
];
function tank(s: number) {
  const y = s > 0 ? 0.59 : -1.24;
  return t11Part('water-tank:' + s, [
    ...tankShell(y),
    ...panelContour(border, s * 1.247),
    ...[front + 0.05, -0.38, 1.52, 3.56].flatMap((x) =>
      Array.from({ length: 5 }, (_, i) =>
        tube(
          p(x, s * 1.235, 1.88 + i * 0.115),
          p(x, s * 1.257, 1.88 + i * 0.115),
          0.012,
          c.greenLight,
        ),
      ),
    ),
  ]);
}
function cabSide(s: number) {
  const y = s * 1.235 - 0.035;
  const panel = (a: number, b: number, z: number, h: number) =>
    box(a, y, z, b - a, 0.07, h, c.green);
  return t11Part('cab-side:' + s, [
    panel(rear, -3.94, 1.4, 2.09),
    panel(-3.22, -2.83, 1.4, 2.09),
    panel(-2.46, front, 1.4, 2.09),
    panel(-2.83, -2.46, 1.4, 1.18),
    panel(-2.83, -2.46, 3.27, 0.22),
    panel(-3.94, -3.22, 3.31, 0.18),
    {
      ...box(-2.83, y + 0.02, 2.58, 0.37, 0.03, 0.69, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    ...[-3.94, -3.22].flatMap((x, i) =>
      cabCorner(x, 3.31, i ? -0.12 : 0.12, -0.12, y),
    ),
    ...[-2.83, -2.46].flatMap((x, i) => [
      ...cabCorner(x, 3.27, i ? -0.08 : 0.08, -0.08, y),
      ...cabCorner(x, 2.58, i ? -0.08 : 0.08, 0.08, y),
    ]),
    ...[-3.94, -3.22].map((x) =>
      tube(p(x, s * 1.3, 1.39), p(x, s * 1.3, 2.63), 0.023, c.green),
    ),
    ...lining(-3.13, front - 0.09, s * 1.277, 1.51, 2.43),
    ...lining(c.frameRear - d + 0.1, rear - 0.1, s * 1.297, 1.51, 2.42),
  ]);
}
function move(q: Part, x: number, z = 0) {
  return { ...q, origin: p(q.origin.x + x, q.origin.y, q.origin.z + z) };
}
function shorterBunker(q: Part) {
  const shapes = q.shapes.map((shape) => {
    if (shape.kind !== 'surface') return shape;
    const points = shape.points.map((v) =>
      v.x > c.cabRear - 0.1 ? { ...v, x: v.x - extra } : v,
    );
    return { ...shape, points };
  });
  return move({ ...q, shapes }, -d, -T51_DROP);
}
function bodyPart(q: Part) {
  if (q.id === 't11:cab-wall:0') return move(q, -d - extra, -T51_DROP);
  if (q.id.startsWith('t11:coal-')) return shorterBunker(q);
  const s = q.id.endsWith(':-1') ? -1 : 1;
  if (q.id.startsWith('t11:cab-side')) return cabSide(s);
  if (q.id.startsWith('t11:cab-door'))
    return move(q, -cityOffsets.t52.cab, -T51_DROP);
  if (q.id === 't11:cab-wall:1' || q.id === 't11:cab-interior')
    return move(q, front - c.cabFront, -T51_DROP);
  if (q.id === 't11:cab-floor') return cabFloor();
  if (q.id === 't11:cab-roof')
    return t11Part(
      'cab-roof',
      t11CabRoof(rear - 0.11, front + 0.08, 1.39, 3.49, 0.25),
    );
  if (/^t11:(cab-|bunker-)/.test(q.id)) return move(q, -d, -T51_DROP);
  if (q.id.startsWith('t11:ventilator')) return move(q, -0.22, -T51_DROP);
  if (q.id.startsWith('t11:lamp:1:')) return move(q, d, wannseeLampLift);
  if (q.id.startsWith('t11:lamp:')) return move(q, -d);
  if (q.id.startsWith('t11:water-neck'))
    return move(q, 1.31, cityOffsets.t52.water);
  if (q.id.startsWith('t11:water-tank')) return tank(s);
}
function boilerPart(q: Part) {
  if (q.id === 't11:chimney')
    return move(q, g.chimney - cityLayouts.t51.chimney);
  if (q.id === 't11:steam-dome') return move(q, 0.16, 0.12);
  if (q.id === 't11:sand-box') return move(q, citySand.t52.x - citySand.t51.x);
  if (q.id.startsWith('t11:steam-pipes:')) {
    const s = q.id.endsWith(':-1') ? -1 : 1;
    return t11Part('steam-pipes:' + s, [
      tube(
        p(2.94, s * 0.54, 2.16),
        p(2.94, s * 1.12, wannseeDeckZ),
        0.072,
        c.black,
      ),
      tube(p(-0.4, s * 0.27, 2.88), p(-0.36, s * 0.63, 1.15), 0.025, c.green),
    ]);
  }
  if (q.id === 't11:air-pump') return move(q, 0.24);
  return q;
}
export function wannseeBody(parts: Part[]) {
  return [
    ...parts.flatMap((q) => bodyPart(q) ?? []),
    ...berlinBoiler().map(boilerPart),
  ];
}
