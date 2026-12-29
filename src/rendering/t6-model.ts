import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { T11 as c, t11Part } from './t11-spec';
import { cityOffsets } from '../shared/t11-geometry';
import { cityLayouts } from './t11-layout';
import { t11CabRoof } from './t11-cab-roof';
import { cabCorner } from './t51-model';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { extrude } from './t11-tank-body';
import {
  redEdge,
  archStart,
  wittfeldApron,
  wittfeldCheek,
  wittfeldFront,
} from './t6-front';
import { panelContour } from './prussian-panel';

const { extension: d, cab } = cityOffsets.t6;
const rear = c.cabRear - d;
const front = -2.8;
const axis = (x: number) => p(x, 0, 2.52);
const move = (q: Part, x: number, z = 0) => ({
  ...q,
  origin: p(q.origin.x + x, q.origin.y, q.origin.z + z),
});
function reservoir(s: number) {
  const start = (c.doorRear + c.doorFront) / 2 - cab;
  const y = s * 1.04;
  const at = (x: number) => p(x, y, 1.21);
  return [
    tube(at(start), at(-2.85), 0.15, c.red),
    ...[start + 0.29, -3.15].flatMap((x) => [
      tube(at(x - 0.027), at(x + 0.027), 0.163, c.darkRed),
      box(x - 0.027, y - 0.06, 1.36, 0.054, 0.12, 0.14, c.darkRed),
    ]),
  ];
}
export function wittfeldFrame() {
  return [
    t11Part('frame', [
      ...[-1, 1].flatMap((s) => [
        box(-6.05, s * 0.56 - 0.07, 0.83, archStart + 6.05, 0.14, 0.605, c.red),
        ...wittfeldCheek(s),
        box(-2.6, s * 0.56 - 0.07, 0.39, archStart + 2.6, 0.14, 0.44, c.red),
        ...reservoir(s),
      ]),
      ...[-4.7, -2.05, -0.2, 1.65].map((x) =>
        box(x - 0.08, -0.67, 1, 0.16, 1.34, 0.29, c.darkRed),
      ),
      box(4.22, -0.63, 1.12, 0.16, 1.26, 0.17, c.darkRed),
      tube(p(2.17, 0, 0.99), p(3.35, 0, 0.99), 0.32, c.black),
      tube(p(3.35, 0, 0.99), p(3.54, 0, 0.99), 0.23, c.green),
    ]),
    wittfeldApron(),
    ...[-1, 1].map(board),
  ];
}
const cabRamp: [number, number][] = [
  [-3.69, 1.44],
  [-3.55, 1.5],
  [-3.55, 1.56],
  [-3.69, 1.5],
];
function board(s: number) {
  const y = s * 1.13 - 0.15;
  const ledge = (a: number, b: number, z: number, h = 0.06) => [
    box(a, y, z - h, b - a, 0.3, h, c.black),
    redEdge(s, [
      [a, z - h],
      [b, z - h],
      [b, z],
      [a, z],
    ]),
  ];
  return t11Part('running-board:0:' + s, [
    ...ledge(-6.05, -5.28, 1.56, 0.12),
    ...ledge(-5.28, -3.69, 1.5),
    ...extrude(cabRamp, y, 0.3, c.black),
    redEdge(s, cabRamp),
    ...ledge(-3.55, 0.42, 1.56),
    ...ledge(0.42, 2.89, 1.79),
    ...ledge(2.89, 3.25, 1.48),
    ...ledge(0.4, 0.46, 1.73, 0.17),
    ...ledge(2.84, 2.89, 1.73, 0.27),
    box(-6.05, s * 0.85 - 0.13, 0.94, 0.72, 0.26, 0.62, c.red),
  ]);
}
function tank(s: number) {
  const y = s > 0 ? 0.57 : -1.24;
  return t11Part('water-tank:' + s, [
    ...tankBody(y),
    ...extrude(
      [
        [front, 2.7],
        [0.98, 2.7],
        [2.89, 2.47],
        [2.89, 2.51],
        [0.98, 2.74],
        [front, 2.74],
      ],
      y - 0.02,
      0.71,
      c.green,
    ),
    ...tankLining(s),
  ]);
}
function tankBody(y: number) {
  return extrude(
    [
      [front, 1.56],
      [0.42, 1.56],
      [0.42, 1.79],
      [2.89, 1.79],
      [2.89, 2.47],
      [0.98, 2.7],
      [front, 2.7],
    ],
    y,
    0.67,
    c.green,
  );
}
const trim = (path: number[][], y: number) => panelContour(path, y, 0.044);
const tankPanels = [
  [
    [front + 0.07, 1.63],
    [-1.11, 1.63],
    [-1.11, 2.63],
    [front + 0.07, 2.63],
  ],
  [
    [-1.03, 1.63],
    [0.25, 1.63],
    [0.32, 1.66],
    [0.36, 1.8],
    [0.42, 1.86],
    [0.78, 1.86],
    [0.78, 2.63],
    [-1.03, 2.63],
  ],
  [
    [0.86, 1.86],
    [2.81, 1.86],
    [2.81, 2.4],
    [0.98, 2.63],
    [0.86, 2.63],
  ],
];
function tankLining(s: number) {
  const y = s * 1.249;
  const end = trim(
    [
      [0.66, 1.86],
      [1.17, 1.86],
      [1.17, 2.4],
      [0.66, 2.4],
    ],
    y,
  );
  return [
    ...tankPanels.flatMap((path) => trim(path, y)),
    ...end.map((face) => ({
      ...face,
      points: face.points.map((q) => p(2.897, s * q.x, q.z)),
    })),
  ];
}
function cabLining(s: number) {
  return [
    ...trim(
      [
        [-4.05, 1.57],
        [-3.79, 1.57],
        [-3.62, 1.68],
        [front - 0.075, 1.68],
        [front - 0.075, 2.59],
        [-4.05, 2.59],
      ],
      s * 1.278,
    ),
    ...trim(
      [
        [-5.99, 1.63],
        [-4.94, 1.63],
        [-4.94, 2.59],
        [-6.14, 2.59],
      ],
      s * 1.299,
    ),
  ];
}
function cabSide(s: number) {
  const y = s * 1.235 - 0.035;
  const panel = (a: number, b: number, z: number, h: number) =>
    box(a, y, z, b - a, 0.07, h, c.green);
  return t11Part('cab-side:' + s, [
    panel(rear, -4.85, 1.56, 2.09),
    panel(rear, -4.85, 1.5, 0.06),
    panel(-4.13, -3.69, 1.5, 0.06),
    panel(-4.13, front, 1.56, 1.11),
    panel(-4.85, front, 3.43, 0.22),
    ...[-4.13, -3.58, -3.06].map((x) => panel(x, x + 0.13, 2.67, 0.76)),
    panel(-2.93, front, 2.67, 0.76),
    ...[-4, -3.45].flatMap((a) => [
      {
        ...box(a, y + 0.02, 2.67, 0.39, 0.03, 0.76, c.glass),
        alpha: CAB_GLASS_ALPHA,
      },
      ...[a, a + 0.39].flatMap((x, i) =>
        cabCorner(x, 3.43, i ? -0.09 : 0.09, -0.09, y),
      ),
    ]),
    ...[-4.85, -4.13].map((x) =>
      tube(p(x, s * 1.305, 1.5), p(x, s * 1.305, 2.71), 0.022, c.green),
    ),
    ...cabLining(s),
  ]);
}
function eave(s: number) {
  const profile = [
    [1.39, 3.65],
    [1.425, 3.6],
    [1.435, 3.49],
    [1.397, 3.49],
    [1.39, 3.595],
  ];
  const edge = (x: number) => profile.map(([y, z]) => p(x, s * y, z));
  const back = edge(rear - 0.1),
    nose = edge(front + 0.14);
  return [
    surface(back, c.black),
    surface([...nose].reverse(), c.black),
    ...back
      .slice(1)
      .map((v, i) => surface([back[i], v, nose[i + 1], nose[i]], c.black)),
  ];
}
function cabPart(q: Part, s: number) {
  if (q.id.startsWith('t11:cab-side')) return cabSide(s);
  if (q.id.startsWith('t11:cab-door')) return move(q, -cab);
  if (q.id === 't11:cab-wall:1' || q.id === 't11:cab-interior')
    return move(q, front - c.cabFront);
  if (q.id === 't11:cab-floor')
    return t11Part('cab-floor', [
      box(rear, -1.24, 1.5, front - rear, 2.48, 0.06, c.black),
    ]);
  if (q.id === 't11:cab-roof')
    return t11Part('cab-roof', [
      ...t11CabRoof(rear - 0.1, front + 0.14, 1.39, 3.65, 0.25),
      ...[-1, 1].flatMap(eave),
      box(-4.77, -0.39, 3.88, 1.66, 0.78, 0.13, c.green),
      box(-4.84, -0.46, 4.01, 1.8, 0.92, 0.05, c.black),
      ...[-4.5, -4, -3.5].map((x) =>
        box(x, -0.4, 3.9, 0.37, 0.8, 0.085, c.black),
      ),
    ]);
  if (/^t11:(cab-|coal-|bunker-|lamp:-1)/.test(q.id)) return move(q, -d);
  if (q.id.startsWith('t11:lamp:1')) return move(q, d);
  if (q.id.startsWith('t11:water-neck'))
    return move(q, 0, cityOffsets.t6.water);
  if (q.id.startsWith('t11:water-tank')) return tank(s);
}
function boiler() {
  return t11Part('boiler', [
    tube(p(1.09, 0, 3.12), p(1.09, 0, 3.36), 0.34, c.green),
    tube(p(-2.44, 0, 3.12), p(-2.44, 0, 3.47), 0.21, c.green),
    tube(axis(front), axis(3.15), 0.73, c.green),
    ...[-2.08, -0.83, 0.56, 1.91, 3.1].map((x) =>
      tube(axis(x), axis(x + 0.035), 0.748, c.black),
    ),
    ...[-1, 1].flatMap((s) => [
      tube(p(front, s * 0.665, 2.89), p(4.96, s * 0.665, 2.89), 0.022, c.green),
      tube(p(3.04, s * 0.62, 2.38), p(2.86, s * 1.12, 1.7), 0.103, c.green),
    ]),
  ]);
}
function chimney() {
  const { chimney: x, height } = cityLayouts.t6;
  const at = (z: number) => p(x, 0, z);
  return t11Part('chimney', [
    tube(at(3.19), at(3.285), 0.265, c.black),
    ...Array.from({ length: 6 }, (_, i) =>
      tube(
        at(3.285 + i * 0.12),
        at(3.405 + i * 0.12),
        0.18 + i * 0.007,
        c.black,
      ),
    ),
    tube(at(height - 0.055), at(height), 0.236, c.black),
  ]);
}
function fittings(q: Part) {
  const drop = 2.52 - c.boilerZ - c.boilerLift;
  if (q.id === 't11:smokebox-door') return move(q, 0.45, drop);
  if (q.id === 't11:steam-dome') return move(q, -0.94, drop + 0.1);
  if (q.id === 't11:sand-box') return move(q, -0.33, drop);
  if (q.id === 't11:safety-valves') return move(q, -1.26, drop + 0.045);
  if (q.id === 't11:chimney') return chimney();
}
export function wittfeldBody(parts: Part[]) {
  return [
    ...parts.flatMap(
      (q) => cabPart(q, q.id.endsWith(':-1') ? -1 : 1) ?? fittings(q) ?? [],
    ),
    boiler(),
    ...wittfeldFront(),
  ];
}
