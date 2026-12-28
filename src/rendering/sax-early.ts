import {
  sax503 as car,
  saxCoaches,
  sax250,
  saxCompartments,
} from '../shared/sax-express';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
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
type Early = 'sax503' | 'sax250';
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
  return key === 'sax503'
    ? [gasTank(), ...[-1, 0, 1].flatMap(axle)]
    : coachBogies(sax250.pivot, sax250.base, true);
}
function axle(i: number): Part[] {
  const at = p(i * car.pivot);
  return [
    {
      ...expressPart('axle:' + i, expressWheels(true), at),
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
  crown: (x: number, s: number) => Part['shapes'],
) {
  const y = s * 1.465;
  return [
    ...[1.37, 2.14, 3.35].map((z) =>
      box(-end, y - 0.012, z, 2 * end, 0.024, 0.016, brass),
    ),
    ...[
      -end + 0.04,
      ...saxCompartments(key).map((c) => c.left),
      end - 0.04,
    ].map((x) => box(x - 0.009, y - 0.012, 1.37, 0.018, 0.024, 1.98, brass)),
    ...sides.flatMap((d) =>
      crown(d * saxCoaches[key].centers.at(-1)!, s).map((shape) =>
        lowerCrown(shape),
      ),
    ),
    ...numberPlate(y),
  ];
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
function lowerCrown(shape: Part['shapes'][number]) {
  const lower = (a: ReturnType<typeof p>) => ({ ...a, z: a.z - 0.24 });
  return shape.kind === 'surface'
    ? { ...shape, points: shape.points.map(lower) }
    : { ...shape, from: lower(shape.from) };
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
