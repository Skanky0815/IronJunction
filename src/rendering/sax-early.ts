import { lining, windowLining } from './coach-lining';
import {
  sax503 as car,
  saxCoaches,
  sax250,
  saxCompartments,
} from '../shared/sax-express';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { expressPart, EXPRESS as E } from './express-coach-spec';
import { expressRoof } from './express-coach-roof';
import { expressFrame } from './express-coach-frame';
import { coachBogies, expressWheels } from './express-coach-bogies';
import { expressEndFittings } from './express-coach-ends';
import { expressEntrances } from './express-coach-entrances';
import { coachLayoutParts, coachLayoutX } from './express-coach-layout';
import { expressAnchors } from './express-coach-anchors';
import { saxEnd } from './sax-express-roof';

const sides = [-1, 1],
  brass = 0xd0a76a;
type Early = 'sax122' | 'sax503' | 'sax250';
export function earlyCoachParts(
  key: Early,
  wall: (s: number, key: Early) => Part['shapes'],
  interior: Part['shapes'],
  brown: number,
): Part[] {
  const end = coachLayoutX(saxCoaches[key].length, E.bodyEnd);
  const parts = fittings(key);
  return [
    {
      id: 'express',
      origin: p(),
      shapes: [],
      anchors: expressAnchors(key),
    },
    ...paintFittings(parts, key, brown),
    ...sides.flatMap((s) => [
      expressPart('wall:' + s, wall(s, key)),
      expressPart('end-wall:' + s, saxEnd(s, brown, end)),
    ]),
    expressPart('interior', interior),
    ...runningGear(key),
  ];
}
function runningGear(key: Early) {
  return key === 'sax503' || key === 'sax122'
    ? [gasTank(), ...[-1, 0, 1].flatMap((i) => fixedAxle(i, car.pivot))]
    : coachBogies(sax250.pivot, sax250.base, true);
}
export function fixedAxle(i: number, pivot: number, prussian = false): Part[] {
  const at = p(i * pivot);
  return [
    {
      ...expressPart('axle:' + i, expressWheels(true, prussian), at),
      anchors: { center: p(0, 0, 0.5), left: p(0, -0.75), right: p(0, 0.75) },
    },
    expressPart(
      'suspension:' + i,
      sides.flatMap((s) => spring(s)),
      at,
    ),
  ];
}
function spring(s: number) {
  const y = s * 1.04;
  return [
    box(-0.15, y - 0.09, 0.39, 0.3, 0.18, 0.25, 0x35312b),
    box(-0.095, y - 0.12, 0.435, 0.19, 0.24, 0.15, 0x51483a),
    tube(p(0, y, 0.57), p(0, y, 0.93), 0.065, E.black),
    ...sides.flatMap((d) => [
      box(d * 0.19 - 0.025, y - 0.048, 0.42, 0.05, 0.096, 0.68, E.black),
      box(d * 0.75 - 0.042, y - 0.06, 0.92, 0.084, 0.12, 0.34, E.black),
      ...[0, 1, 2].map((n) =>
        tube(
          p(0, y, 0.79 + 0.047 * n),
          p(d * (0.52 + 0.115 * n), y, 0.86 + n * 0.047),
          0.031,
          0x39362f,
        ),
      ),
    ]),
  ];
}
export function earlyTrim(
  key: Early,
  s: number,
  end: number,
  panes: { x: number; w: number }[],
) {
  if (key === 'sax122') return pairedTrim(s, end, panes);
  const y = s * 1.459,
    rows = saxCompartments(key);
  const edges = [
    -end + 0.04,
    ...rows.map((c) => c.left),
    rows[rows.length - 1].right,
    end - 0.04,
  ];
  return [
    ...[1.37, 2.07, 3.35].map((z) =>
      lining(y, edges[0], z, 2 * end - 0.08, 0.015, brass),
    ),
    ...edges.map((x) =>
      lining(y, x - 0.0075, 1.385, 0.015, x === 0 ? 1.725 : 1.965, brass),
    ),
    ...panes.flatMap(({ x, w }) => windowLining(y, x, w, brass)),
    ...numberPlate(s * 1.465),
  ];
}
function pairedTrim(s: number, end: number, panes: { x: number; w: number }[]) {
  const y = s * 1.459,
    black = 0x211c19;
  const edges = [-end, -1.95, 0, 1.95, 3.9, end];
  return [
    ...[1.33, 2.1, 3.34].map((z) => lining(y, -end, z, 2 * end, 0.048, black)),
    ...edges
      .slice(1)
      .flatMap((b, i) => [
        lining(y, b - 0.045, 1.35, 0.045, b === 0 ? 1.77 : 1.99, black),
        ...roundedPanel(s * 1.463, edges[i] + 0.054, b - 0.065, 1.405, 2.069),
      ]),
    ...panes.flatMap(({ x, w }) =>
      roundedPanel(
        s * 1.463,
        x - w / 2 - 0.046,
        x + w / 2 + 0.046,
        2.154,
        3.18,
      ),
    ),
    ...numberPlate(s * 1.47),
  ];
}
function roundedPanel(y: number, l: number, r: number, b: number, t: number) {
  const corners = [
    [l, b + 0.052],
    [l + 0.052, b],
    [r - 0.052, b],
    [r, b + 0.052],
    [r, t - 0.052],
    [r - 0.052, t],
    [l + 0.052, t],
    [l, t - 0.052],
  ];
  const inset = (x: number, z: number) =>
    p(
      x + Math.sign(l + r - 2 * x) * 0.012,
      y,
      z + Math.sign(t + b - 2 * z) * 0.012,
    );
  return corners.map(([x, z], i) => {
    const [u, v] = corners[(i + 1) % corners.length];
    const points = [p(x, y, z), p(u, y, v), inset(u, v), inset(x, z)];
    return surface(y > 0 ? points.reverse() : points, brass);
  });
}
function numberPlate(y: number) {
  return [
    box(-0.18, y - 0.02, 3.137, 0.36, 0.05, 0.188, 0xe5dfc7),
    ...sides.map((d) =>
      tube(
        p(d * 0.18, y - 0.022, 3.231),
        p(d * 0.18, y + 0.028, 3.231),
        0.094,
        0xe5dfc7,
      ),
    ),
  ];
}
function fittings(key: Early) {
  return coachLayoutParts(saxCoaches[key].length, [
    ...(key === 'sax250'
      ? expressFrame(false)
      : expressFrame(false, true, false).filter(
          (part) => part.id !== 'express:gas-tanks',
        )),
    ...expressEntrances('ab4u'),
    ...expressRoof('ab4u'),
    ...sides.flatMap((s) => expressEndFittings(s, true)),
  ]);
}

function gasTank() {
  return expressPart('gas-tanks', [
    tube(p(0.65, 0, 0.7), p(3.43, 0, 0.7), 0.235, E.black),
    ...[1.04, 3.04].map((x) => box(x, -0.05, 0.9, 0.06, 0.1, 0.35, E.black)),
  ]);
}

function paintFittings(parts: Part[], key: Early, brown: number) {
  return parts.map((a) => ({
    ...a,
    shapes: a.shapes.map((shape) =>
      key === 'sax250' && shape.color === E.roof
        ? { ...shape, color: 0xd9d6c9 }
        : shape.color === E.green
          ? { ...shape, color: brown }
          : shape,
    ),
  }));
}
