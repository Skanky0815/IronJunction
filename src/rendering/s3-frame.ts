import { borries } from '../shared/s101-borries';
import { drillingFrame, tenSaddle } from './s102-frame';
import { innerDeck } from './s101-details';
import { gerdaUnderframe } from './s52o-frame';
import { oldenburgDetails } from './s3-oldenburg';
import * as aprons from './s3-aprons';
import {
  S3 as g,
  S4,
  expressGeometry,
  type ExpressKey,
  s3Lamp,
  s3LampStand,
  compoundApronZ,
} from '../shared/s3-geometry';
import { frontPlinth } from './s101-fittings';
import { tenCylinder, tenFrame, tenFrontCover } from './s10-details';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { axles } from './g3-wheels';
import { sidePrism } from './g3-shapes';
import { squareHandleLamp } from './loco-lamp-shapes';
import { ends } from './g3-frame';
export function line(path: number[][], y: number, color: number, r: number) {
  const at = (i: number) => point(path[i][0], y, path[i][1]);
  return path.slice(1).map((_, i) => tube(at(i), at(i + 1), r, color));
}
export { wheels } from './s3-motion';
export function cylinder(
  s: number,
  equal: boolean,
  compound: boolean,
  ten: boolean,
) {
  const at = (x: number) => point(x, s * 1.155, 0.99),
    r = compound ? 0.395 : equal ? 0.354 : s > 0 ? 0.31 : 0.404;
  return g3Part('cylinder:' + s, [
    tube(at(5.17), at(6.02), r, c.green),
    ...[5.16, 5.98].map((x) => tube(at(x), at(x + 0.055), r + 0.015, c.black)),
    tube(at(6.03), at(6.1), r * 0.84, c.black),
    tube(at(6.09), at(6.17), 0.09, c.gearSteel),
    box(5.22, s * 1.15 - 0.235, 1.17, 0.73, 0.47, equal ? 0.34 : 0.45, c.green),
    ...[0.855, 1.11].map((z) =>
      box(3.89, s * 1.155 - 0.055, z, 1.31, 0.11, 0.036, c.gearSteel),
    ),
    box(3.9, s * 1.155 - 0.06, 0.85, 0.045, 0.12, 0.65, c.black),
    ...(ten
      ? tenCylinder(s, compound)
      : [
          tube(
            point(5.6, s * 0.5, 1.92),
            point(5.6, s * 1.12, 1.43),
            0.12,
            c.black,
          ),
        ]),
  ]);
}
function cover(x: number, s: number, r: number) {
  const arc = Array.from({ length: 19 }, (_, i): [number, number] => {
    const a = 0.54 + (i * (Math.PI - 1.08)) / 18;
    return [x + (r + 0.1) * Math.cos(a), r + (r + 0.1) * Math.sin(a)];
  });
  if (s > 0) arc.reverse();
  const p = (i: number, y: number) => point(arc[i][0], y * s, arc[i][1]);
  return [
    ...(x < 0
      ? [surface(arc.map((_, i) => p(i, 0.66)).reverse(), c.green)]
      : []),
    ...sidePrism(arc, 0.893 * s, 0.925 * s, c.green),
    ...arc
      .slice(1)
      .map((_, i) =>
        surface(
          [p(i, 0.893), p(i, 0.66), p(i + 1, 0.66), p(i + 1, 0.893)],
          c.green,
        ),
      ),
  ];
}
const stepped = aprons.stepped;
const passengerFront: [number, number][] = [
  [6.99, 1.59],
  [7.03, 1.54],
  [7.12, 1.3],
  [7.22, 1.19],
  [7.5, 1.19],
];
const passenger = [...stepped.slice(0, 5), ...passengerFront];
const passengerApron: [number, number][] = [
  [6.465, 1.05],
  [6.465, 1.576],
  ...passengerFront.map(([x, z]): [number, number] => [x, z - 0.014]),
  [7.5, 1.05],
];
const halle = [
  ...stepped.slice(0, 6),
  [3.34, 1.59],
  [3.43, 1.73],
  [5.01, 1.73],
  [5.09, 1.86],
  ...stepped.slice(10),
];
const cologne = [
  ...stepped.slice(0, 4),
  [-0.86, 1.73],
  [7.58, 1.73],
  [7.61, 1.34],
  [7.68, 1.23],
  [7.76, 1.19],
  [8.22, 1.19],
];
const straight = [
  ...stepped.slice(0, 5),
  [7.06, 1.59],
  [7.08, 1.29],
  [7.12, 1.22],
  [7.19, 1.19],
  [S4.front, 1.19],
];
const hannover = [...stepped.slice(0, 5), ...aprons.hannoverEnd];
function casselProfile([x, z]: number[]): [number, number] {
  const { front, runningBoardZ } = expressGeometry.p41;
  return [x === 7.5 ? front : x, z > 1.4 ? z + runningBoardZ - 1.59 : z];
}
function oldenburgProfile([x, z]: number[]): [number, number] {
  return [x > 6 ? x - 1 : x, casselProfile([x, z])[1]];
}
const boardEdges = {
  p41o: passenger.map(oldenburgProfile),
  p41: passenger.map(casselProfile),
  p42: passenger,
  viiiv1: passenger,
  s3o: [
    ...stepped.slice(0, 6),
    [3.08, 1.71],
    [5.01, 1.71],
    [5.12, 1.86],
    ...stepped.slice(10),
  ],
  s3: stepped,
  s4: straight,
  s51: hannover,
  s52o: aprons.gerdaBoard,
  s52: halle,
  s6: cologne,
};
function boards(s: number, family: ExpressKey, a18: boolean) {
  if (family === 's10' || family === 's101' || family === 's102')
    return tenBoard(expressGeometry[family], s);
  if (family === 'xiih2' || family === 'p6' || family === 's2') return [];
  const edge = a18
    ? [[-2.08, 1.59], ...straight.slice(5, -1), [7.5, 1.19]]
    : boardEdges[family];
  if (s > 0) return boardFaces([...edge].reverse(), s);
  return boardFaces(edge, s);
}
function boardFaces(edge: number[][], s: number) {
  const p = (i: number, y: number, d = 0) =>
    point(edge[i][0], s * y, edge[i][1] + d);
  return edge
    .slice(1)
    .flatMap((_, i) => [
      surface(
        [p(i, 0.91), p(i, 1.35), p(i + 1, 1.35), p(i + 1, 0.91)],
        c.black,
      ),
      surface(
        [
          p(i, 1.35),
          p(i, 1.35, -0.087),
          p(i + 1, 1.35, -0.087),
          p(i + 1, 1.35),
        ],
        c.red,
      ),
    ]);
}
const highDeck = (family: ExpressKey) => family === 's10' || family === 's102';
const frameExtension: Partial<Record<ExpressKey, number>> = {
  s101: 0.25,
  s6: 1.66,
  s4: 1.3,
  p41: 1.1,
};
function frameSide(s: number, family: ExpressKey) {
  const { drivers, front, leading } = expressGeometry[family];
  const y = s * 0.53,
    span = leading[1] - leading[0] + 0.98;
  const length = highDeck(family)
    ? front - 6.56
    : (frameExtension[family] ?? 0.94);
  const step = family === 'p41o' ? 5.51 : 6.51;
  const guard = family === 's4' ? 7.63 : front - 0.27;
  return [
    box(g.joint, y - 0.065, 1.1, 5.25, 0.13, 0.32, c.red),
    ...drivers.map((x) =>
      box(x - 0.18, y - 0.065, 0.8, 0.36, 0.13, 0.31, c.darkRed),
    ),
    box(3.17, y - 0.065, 1.08, step - 3.17, 0.13, 0.32, c.red),
    box(step, y - 0.065, 1.08, length, 0.13, 0.08, c.red),
    box(leading[0] - 0.55, y - 0.06, 0.51, span, 0.12, 0.21, c.darkRed),
    box(guard, s * 0.76 - 0.045, 0.11, 0.085, 0.09, 1, c.red),
  ];
}
function side(
  s: number,
  family: ExpressKey,
  vonBorries: boolean,
  a18: boolean,
) {
  const { drivers, radius } = expressGeometry[family];
  if (family === 's102')
    return [
      ...drillingFrame(s),
      ...boards(s, family, a18),
      ...brakes(s, drivers, true),
    ];
  const base = [...frameSide(s, family), ...boards(s, family, a18)];
  if (family === 's52o') return [...base, ...gerdaUnderframe(s, drivers)];
  return [
    ...base,
    ...(highDeck(family) ? [] : drivers.flatMap((x) => cover(x, s, radius))),
    ...(family === 's10' || family === 's101'
      ? tenFrame(s, vonBorries ? borries : expressGeometry[family])
      : underCab(s)),
    ...brakes(
      s,
      drivers.map((x) => x + radius - 0.99),
      family === 's101',
    ),
  ];
}
function underCab(s: number) {
  return [
    ...[-0.26, 0.19].map((x) =>
      box(x, s * 1.03 - 0.052, 1.39, 0.06, 0.104, 0.135, c.darkRed),
    ),
    tube(
      point(-0.34, s * 1.03, 1.29),
      point(0.27, s * 1.03, 1.29),
      0.139,
      c.red,
    ),
  ];
}
function brakes(s: number, drivers: number[], compound: boolean) {
  const pad = compound ? c.darkRed : c.black;
  return [
    ...drivers.flatMap((x) => [
      box(x + 1.01, s * 0.78 - 0.08, 0.79, 0.07, 0.16, 0.39, pad),
      tube(
        point(x + 0.93, s * 0.92, 0.39),
        point(x + 1.04, s * 0.92, 1.42),
        0.03,
        c.darkRed,
      ),
    ]),
    tube(
      point(-1.7, s * 0.93, 0.37),
      point(drivers.length === 3 ? drivers[2] + 0.94 : 2.9, s * 0.93, 0.37),
      0.026,
      c.darkRed,
    ),
  ];
}
function lamps(x: number, family?: ExpressKey) {
  return [-1, 1].flatMap((s) => {
    const { y, z } = s3Lamp(Math.sign(x), s, family);
    return squareHandleLamp(x, y, z, s3LampStand);
  });
}
const leadingRadius = (family: ExpressKey) =>
  family === 'viiiv1' ? expressGeometry.viiiv1.leadingRadius : 0.5;
export function frame(family: ExpressKey, vonBorries = false, a18 = false) {
  const ten = family.startsWith('s10'),
    equal =
      family === 's4' || family === 's6' || family.startsWith('p41') || ten,
    compound = family === 's51' || family === 's101';
  const { drivers, rear, front, leading, radius } = expressGeometry[family],
    x = (vonBorries ? borries : expressGeometry[family]).cylinder.x,
    dx = ten ? x - 5.6 : leading[0] - 4.5;
  return [
    g3Part('frame', [
      ...axles(drivers, radius),
      ...(family === 's101' ? innerDeck() : []),
      ...axles(leading, a18 ? 0.45 : leadingRadius(family)),
      box(5.36 + dx, -0.62, 0.7, 0.48, 1.24, 0.4, c.darkRed),
      ...[-1, 1].flatMap((s) => side(s, family, vonBorries, a18)),
      ...(a18 ? frontApron(family, aprons.a18Apron) : apron(family)),
      ten
        ? tenSaddle(family, front)
        : saddle(family === 'p41' ? 0 : family === 'p41o' ? -1 : dx),
      box(-2.11, -0.145, 0.92, 0.35, 0.29, 0.12, c.black),
    ]),
    ...[-1, 1].map((s) => ({
      ...cylinder(s, equal, compound, ten),
      origin: point(dx, 0, radius - 0.99),
    })),
    ...(family === 's3o' ? [oldenburgDetails()] : []),
    ...frameEnds(family, front, rear),
  ];
}
export function frameEnds(
  family: ExpressKey,
  front: number,
  rear: number,
  reach = 0.65,
) {
  return [
    ...ends(
      1,
      front,
      reach,
      (x) => lamps(x, family),
      family === 's101' ? compoundApronZ - 0.014 : undefined,
    ),
    ...ends(-1, rear, reach, (x) => lamps(x)),
  ];
}
function frontApron(
  family: ExpressKey,
  profile = apronProfiles[family] ?? aprons.frankfurtApron,
) {
  return sidePrism(
    profile,
    -1.17,
    1.17,
    family === 's3o' || family === 's52o' ? c.black : c.red,
  ).map((face) => {
    const [a, b] = face.points;
    const top = b.x > a.x && face.points.some((p) => p.y !== a.y);
    return top ? { ...face, color: c.black } : face;
  });
}

const apronProfiles: Partial<Record<ExpressKey, [number, number][]>> = {
  s52o: aprons.gerdaApron,
  viiiv1: passengerApron,
  p41o: passengerApron.map(oldenburgProfile),
  p41: passengerApron.map(casselProfile),
  p42: passengerApron,
  s6: aprons.cologneApron,
  s51: aprons.hannoverApron,
  s4: aprons.erfurtApron,
};
const highStep = (front: number) =>
  front === expressGeometry.s102.front
    ? expressGeometry.s102.leading[1]
    : front - 1.46;
type TenSpec = typeof expressGeometry.s10;
function tenBoard(spec: TenSpec, s: number) {
  const { front, deck, drive } = spec,
    drivers = spec === expressGeometry.s102 ? [] : spec.drivers;
  const high = drive === 2,
    end = high ? highStep(front) : front - 0.64,
    y = s * 1.13;
  return [
    box(-0.32, y - 0.22, deck - 0.087, end + 0.32, 0.44, 0.073, c.red),
    box(-0.32, y - 0.22, deck - 0.014, end + 0.32, 0.44, 0.014, c.black),
    ...(high
      ? drivers
          .slice(1)
          .flatMap((x) => [
            tube(
              point(x - 1.05, s * 0.75, 1.49),
              point(x - 0.62, s * 0.75, 2),
              0.052,
              c.red,
            ),
            tube(
              point(x - 1.05, s * 0.75, 1.49),
              point(x - 1.48, s * 0.75, 2),
              0.052,
              c.red,
            ),
          ])
      : [box(-0.38, y - 0.22, 1.315, 0.06, 0.44, 0.28, c.red)]),
  ];
}
function apron(key: ExpressKey) {
  if (key !== 's10' && key !== 's101' && key !== 's102') return frontApron(key);
  const spec = expressGeometry[key];
  if (spec.drive === 1) return frontPlinth();
  const { front } = spec,
    step = highStep(front);
  return [
    ...tenFrontCover(step, front, key === 's102'),
    ...[-1, 1].map((s) =>
      box(front - 1.6, s * 0.62 - 0.07, 1.05, 1.57, 0.14, 0.12, c.red),
    ),
  ];
}
function saddle(dx: number) {
  return box(5.2 + dx, -0.68, 1.26, 1.23, 1.36, dx ? 0.98 : 0.63, c.black);
}
