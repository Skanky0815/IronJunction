import { isMecklenburg, t3Radius, regionalBadge } from '../shared/t3-regional';
import type { T3Region } from '../shared/t3-regional';
import { enginePaint, oldenburgTenderPaint } from './engine-paint';
import type { Plaque } from './loco-plate-lettering';
import type { Part, Vec3 } from './modular/assembly';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { panelPaint } from './prussian-panel';
import { T3, t3Part } from './t3-spec';

const mecklenburg = enginePaint(
  0x243b30,
  0x375143,
  0x722c27,
  0x53221e,
  0xd0a85a,
);
export function regionalPlates(key: T3Region, number: string): Plaque[] {
  return [
    [
      'cab',
      -2.211,
      1.275,
      1.98,
      { text: isMecklenburg(key) ? 'M.F.F.E.' : 'G.O.E.', height: 0.098 },
    ],
    ['cab', -2.211, 1.275, 1.67, { text: '', serial: true, height: 0.14 }],
    [
      'cab',
      -0.84,
      1.218,
      1.85,
      { text: regionalBadge(key, number), height: 0.12 },
    ],
  ];
}
export function regionalPaint<P extends Part>(part: P, key?: T3Region): P {
  if (!key) return part;
  const paint = isMecklenburg(key) ? mecklenburg : oldenburgTenderPaint,
    panel = /^t3:(cab-side|coal-box):/.test(part.id);
  const shapes = part.shapes
    .filter(
      (s) =>
        !panel ||
        !panelPaint(s.color) ||
        (isMecklenburg(key) && s.color !== 0x0e0e11),
    )
    .map((s) => paint(part.id.endsWith(':rim'), s));
  return { ...part, shapes };
}
function smallerWheel(p: Part, k: number) {
  const resize = ({ x, y, z }: Vec3) => point(x * k, y, z * k);
  return {
    ...p,
    shapes: p.shapes.map((s) => {
      if (s.kind === 'surface') return { ...s, points: s.points.map(resize) };
      if (s.kind === 'tube')
        return {
          ...s,
          from: resize(s.from),
          to: resize(s.to),
          radius: s.radius * k,
        };
      return s;
    }),
  };
}
export function regionalParts(parts: Part[], key?: T3Region): Part[] {
  if (!key) return parts;
  const early = key === 't3ma' || key === 't3o';
  return parts
    .flatMap((p) => {
      if (isMecklenburg(key) && p.id.startsWith('t3:wheel:'))
        return [smallerWheel(p, t3Radius(key) / T3.radius)];
      if (early && p.id === 't3:steam-dome') return [regulator()];
      if (p.id === 't3:cab-roof' && key === 't3o') return [p, heberlein()];
      if (p.id === 't3:frame' && key === 't3or')
        return [p, pivotMount(key), shuntingSteps()];
      if (p.id === 't3:frame') return [p, pivotMount(key)];
      return [p];
    })
    .map((p) => regionalPaint(p, key));
}
function pivotMount(key: T3Region) {
  const heusinger = key === 't3mh';
  return t3Part(
    'gear-support',
    [-1, 1].map((side) =>
      heusinger
        ? box(0.72, side * 1.17 - 0.045, 1.12, 0.1, 0.09, 0.16, T3.red)
        : box(0.77, side * 1.14 - 0.045, 1.38, 0.1, 0.09, 0.16, T3.black),
    ),
  );
}
function regulator() {
  return t3Part('regulator', [
    tube(point(0.76, 0, 2.63), point(0.76, 0, 2.93), 0.165, T3.green),
    tube(point(0.76, 0, 2.91), point(0.76, 0, 2.95), 0.19, T3.greenLight),
    tube(point(0.76, 0, 2.95), point(0.76, 0, 3.04), 0.048, T3.brass),
    ...[-1, 1].flatMap(inlet),
  ]);
}
function inlet(s: number) {
  const path = [
    point(0.76, 0, 2.84),
    point(0.76, 0.38 * s, 2.84),
    point(0.87, 0.64 * s, 2.57),
    point(1.05, 0.72 * s, 2.46),
    point(2.19, 0.72 * s, 2.46),
    point(2.38, 0.8 * s, 2.32),
    point(2.4, 1.09 * s, 1.56),
    point(2.4, 1.09 * s, 1.14),
  ];
  return [
    ...path.slice(1).map((p, i) => tube(path[i], p, 0.072, T3.black)),
    ...[1.14, 2.06].map((x) =>
      tube(
        point(x, 0.72 * s, 2.46),
        point(x + 0.05, 0.72 * s, 2.46),
        0.091,
        T3.black,
      ),
    ),
  ];
}
function heberlein() {
  const rear = T3.frameRear - 0.1;
  return t3Part('heberlein', [
    ...[rear, -1.89].flatMap(pulley),
    tube(point(rear, 0.55, 4.006), point(-1.89, 0.55, 4.006), 0.014, T3.black),
    tube(
      point(rear - 0.095, 0.55, 3.91),
      point(rear - 0.095, 0.55, 2.08),
      0.014,
      T3.black,
    ),
    tube(
      point(rear - 0.095, 0.55, 2.08),
      point(T3.frameRear, 0.55, 2.08),
      0.073,
      T3.black,
    ),
    tube(point(-1.8, 0.55, 3.91), point(-1.67, 0.55, 3.4), 0.014, T3.black),
    tube(point(-1.75, 0.55, 3.4), point(-1.63, 0.55, 3.4), 0.067, T3.black),
  ]);
}
function shuntingSteps() {
  return t3Part(
    'shunting-steps',
    [-1, 1].flatMap((s) => [
      box(3.08, s * 1.13 - 0.14, 0.57, 0.33, 0.28, 0.05, T3.red),
      tube(
        point(3.27, s * 1.17, 0.59),
        point(3.27, s * 1.17, 1.95),
        0.026,
        T3.black,
      ),
      tube(
        point(3.27, s * 1.17, 1.95),
        point(3.07, s * 1.17, 1.95),
        0.026,
        T3.black,
      ),
      tube(
        point(3.07, s * 1.17, 1.95),
        point(3.07, s * 1.17, 1.36),
        0.026,
        T3.black,
      ),
    ]),
  );
}

function pulley(x: number) {
  return [
    ...[-1, 1].map((s) =>
      box(
        x - 0.028,
        0.55 + s * 0.066 - 0.015,
        3.61,
        0.056,
        0.03,
        0.3,
        T3.black,
      ),
    ),
    tube(point(x, 0.49, 3.91), point(x, 0.61, 3.91), 0.096, T3.greenLight),
    tube(point(x, 0.45, 3.91), point(x, 0.65, 3.91), 0.032, T3.brass),
  ];
}
