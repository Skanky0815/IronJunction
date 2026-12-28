import {
  sax09 as g,
  saxCompartments,
  saxSigns,
  saxCoaches,
  type SaxCoach,
} from '../shared/sax-express';
import { point as p, type Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { EXPRESS as E, expressPart } from './express-coach-spec';
import { coachLayoutParts, coachLayoutX } from './express-coach-layout';
import { expressFrame } from './express-coach-frame';
import { expressEntrances } from './express-coach-entrances';
import { expressEndFittings } from './express-coach-ends';
import { coachBogies } from './express-coach-bogies';
import { expressAnchors } from './express-coach-anchors';
import { expressWindow } from './express-coach-windows';
import { earlyCoachParts, earlyTrim } from './sax-early';
import { saxRoof, saxEnd } from './sax-express-roof';

const sides = [-1, 1];
const brown = 0x79442d,
  moulding = 0x502e20,
  gilt = 0xd0a76a;
const wallEnd = coachLayoutX(g.length, E.doorBayStart);

export function saxCoachParts(key: SaxCoach): Part[] {
  if (key === 'sax503' || key === 'sax250')
    return earlyCoachParts(key, wall, interior(key), brown);
  const fittings = coachLayoutParts(g.length, [
    ...expressFrame(false),
    ...expressEntrances('ab4u'),
    ...sides.flatMap((end) => expressEndFittings(end, true)),
  ]);
  return [
    {
      id: 'express',
      origin: p(),
      shapes: [],
      anchors: expressAnchors(key),
    },
    ...fittings.map((a) => ({
      ...a,
      shapes: a.shapes.map((s) =>
        s.color === E.green ? { ...s, color: brown } : s,
      ),
    })),
    ...coachBogies(g.pivot, g.base, false),
    ...sides.map((s) => expressPart('wall:' + s, wall(s, key))),
    ...sides.map((s) => expressPart('end-wall:' + s, saxEnd(s, brown))),
    expressPart('roof', saxRoof(brown, saxCoaches[key].centers)),
    expressPart('interior', interior(key)),
  ];
}

function wall(s: number, key: SaxCoach) {
  const wallEnd = coachLayoutX(saxCoaches[key].length, E.doorBayStart);
  const last = key === 'sax503' ? 4.47 : key === 'sax250' ? 6.45 : 7.65;
  const panes = [-last, ...saxCoaches[key].centers, last];
  const y = s * E.halfWidth;
  const panel = (a: number, b: number, z: number, h: number) =>
    box(a, y - (s > 0 ? 0.085 : 0), z, b - a, 0.085, h, brown, 'coachPaint');
  let edge = -wallEnd;
  const windows = panes.flatMap((x) => {
    const wc = Math.abs(x) === last;
    const w = wc ? 0.66 : s > 0 ? 1.06 : 1.24;
    const post = panel(edge, x - w / 2, 2.18, 0.93);
    edge = x + w / 2;
    return [post, ...expressWindow(x, w, s, wc && s > 0, E.halfWidth - 0.045)];
  });
  return [
    panel(-wallEnd, wallEnd, E.floor, 2.18 - E.floor),
    panel(-wallEnd, wallEnd, 3.11, E.eaves - 3.11),
    ...windows,
    panel(edge, wallEnd, 2.18, 0.93),
    ...(key === 'sax503' || key === 'sax250'
      ? earlyTrim(key, s, wallEnd, crown)
      : sideTrim(s, key)),
  ];
}
function sideTrim(s: number, key: SaxCoach) {
  const { classes, plate, height } = saxSigns[key];
  const divisions = key === 'sax09' ? [-3.075, 3.075] : [-2.975, 1.375];
  const y = s * E.halfWidth;
  return [
    ...[1.34, 2.14, 3.37].map((z) =>
      box(
        -wallEnd,
        y + s * 0.014 - 0.017,
        z,
        2 * wallEnd,
        0.034,
        0.039,
        moulding,
      ),
    ),
    ...lines(s, [-wallEnd, ...divisions, wallEnd]),
    ...(key === 'sax09'
      ? []
      : divisions.map((x) =>
          box(x, y + s * 0.015 - 0.016, 1.38, 0.037, 0.032, 0.76, moulding),
        )),
    ...classes.flatMap(([, x]) => crown(x, s)),
    ...numberPlate(plate, height, s),
  ];
}
function numberPlate(plate: number, height: number, s: number) {
  return [
    box(
      plate - 0.235,
      s * 1.468 - 0.012,
      height - 0.111,
      0.47,
      0.024,
      0.221,
      gilt,
    ),
    box(
      plate - 0.221,
      s * 1.485 - 0.009,
      height - 0.097,
      0.442,
      0.018,
      0.193,
      E.black,
    ),
  ];
}

function lines(side: number, borders: number[]) {
  const y = side * 1.457;
  return borders.slice(1).flatMap((b, i) => {
    const l = borders[i] + 0.065,
      r = b - 0.065;
    const path = [
      [l, 1.45],
      [l + 0.055, 1.395],
      [r - 0.055, 1.395],
      [r, 1.45],
      [r, 2.03],
      [r - 0.055, 2.085],
      [l + 0.055, 2.085],
      [l, 2.03],
    ];
    const inset = (x: number, z: number) =>
      p(
        x + Math.sign(l + r - 2 * x) * 0.012,
        y,
        z + Math.sign(1.7 - z) * 0.012,
      );
    return path.map(([x, z], j) => {
      const [u, v] = path[(j + 1) % path.length];
      const band = [p(x, y, z), p(u, y, v), inset(u, v), inset(x, z)];
      return surface(side > 0 ? band.reverse() : band, gilt);
    });
  });
}

function crown(x: number, s: number) {
  const at = (dx: number, z: number) => p(x + dx, s * 1.47, z);
  return [
    box(x - 0.076, s * 1.47 - 0.012, 1.912, 0.152, 0.024, 0.021, gilt),
    ...[-1, 0, 1].map((i) =>
      surface(
        [
          at(i * 0.045 - 0.03, 1.933),
          at(i * 0.045 + 0.03, 1.933),
          at(i * 0.096, 2.007 - Math.abs(i) * 0.022),
        ],
        gilt,
      ),
    ),
  ];
}

function interior(key: SaxCoach) {
  return [
    ...saxCompartments(key).flatMap(({ left, right, third, first }) => {
      const fabric = third ? 0x966437 : first ? 0x6a3641 : 0x35534e;
      return [
        box(left, -0.73, 1.3, 0.044, 2.09, 2.08, moulding),
        box(left, -0.73, 1.3, right - left, 0.045, 0.83, brown),
        ...sides.flatMap((s) => {
          const end = s < 0 ? left + 0.07 : right - 0.07;
          return bench(end, s, third, fabric);
        }),
      ];
    }),
    box(
      key === 'sax503' ? 3.9 : key === 'sax250' ? 5.85 : 7.175,
      -0.73,
      1.3,
      0.044,
      2.09,
      2.08,
      moulding,
    ),
  ];
}

function bench(end: number, s: number, third: boolean, fabric: number) {
  return [
    box(
      end - (s > 0 ? 0.52 : 0),
      -0.65,
      1.53,
      0.52,
      1.96,
      third ? 0.14 : 0.23,
      fabric,
    ),
    box(
      end - (s > 0 ? 0.13 : 0),
      -0.65,
      third ? 1.67 : 1.76,
      0.13,
      1.96,
      third ? 0.57 : 0.73,
      fabric,
    ),
  ];
}
