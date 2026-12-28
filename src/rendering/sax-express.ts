import {
  salonWalls,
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
import { middleWall, middleEntry } from './sax-middle-entry';
import { earlyCoachParts, earlyTrim } from './sax-early';
import { saxRoof, saxEnd } from './sax-express-roof';

const sides = [-1, 1];
const brown = 0x79442d,
  moulding = 0x502e20,
  gilt = 0xd0a76a;

export function saxCoachParts(key: SaxCoach): Part[] {
  if (key === 'sax122' || key === 'sax503' || key === 'sax250')
    return earlyCoachParts(key, wall, interior(key), brown);
  const g = saxCoaches[key];
  const fittings = coachLayoutParts(g.length, [
    ...saxonFrame(key),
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
    ...paint(fittings),
    ...(key === 'sax959' || key === 'sax961' ? paint(middleEntry(brown)) : []),
    ...coachBogies(g.pivot, g.base, false),
    ...sides.map((s) => expressPart('wall:' + s, wall(s, key))),
    ...sides.map((s) =>
      expressPart(
        'end-wall:' + s,
        saxEnd(s, brown, coachLayoutX(g.length, E.bodyEnd)),
      ),
    ),
    expressPart('roof', saxRoof(brown, g.centers, g.length, key === 'sax961')),
    expressPart('interior', interior(key)),
  ];
}

function wall(s: number, key: SaxCoach) {
  const wallEnd = coachLayoutX(saxCoaches[key].length, E.doorBayStart);
  if (key === 'sax959' || key === 'sax961')
    return middleWall(s, wallEnd, brown);
  const panes = sideWindows(key, s);
  const y = s * E.halfWidth;
  const panel = (a: number, b: number, z: number, h: number) =>
    box(a, y - (s > 0 ? 0.085 : 0), z, b - a, 0.085, h, brown, 'coachPaint');
  let edge = -wallEnd;
  const windows = panes.flatMap(({ x, w }, i) => {
    const wc = i === 0 || i === panes.length - 1;

    const post = panel(edge, x - w / 2, 2.18, 0.93);
    edge = x + w / 2;
    return [post, ...expressWindow(x, w, s, wc && s > 0, E.halfWidth - 0.045)];
  });
  return [
    panel(-wallEnd, wallEnd, E.floor, 2.18 - E.floor),
    panel(-wallEnd, wallEnd, 3.11, E.eaves - 3.11),
    ...windows,
    panel(edge, wallEnd, 2.18, 0.93),
    ...(key === 'sax122' || key === 'sax503' || key === 'sax250'
      ? earlyTrim(key, s, wallEnd, panes)
      : sideTrim(s, key)),
  ];
}
function sideWindows(key: SaxCoach, s: number) {
  if (key === 'sax122')
    return [
      -4.47,
      ...saxCoaches.sax122.centers.flatMap((x) => [x - 0.355, x + 0.355]),
      4.47,
    ].map((x) => ({ x, w: 0.59 }));
  if (key === 'sax24') return salonWindows(s);
  if (key === 'sax1047') return sleeperWindows();
  const last = endWindow(key);
  return key === 'sax64'
    ? windows64(s)
    : [-last, ...saxCoaches[key].centers, last].map((x) => ({
        x,
        w: Math.abs(x) === last ? 0.66 : s > 0 ? 1.06 : 1.24,
      }));
}
function salonWindows(side: number) {
  const groups =
    side > 0
      ? [-6.3, -5.27, -3.97, -3.03, -1.55, -0.13, 1.31, 2.98, 4.36, 5.84]
      : [
          -6.3, -5.27, -3.97, -3.03, -1.55, -0.57, 0.41, 1.39, 2.98, 3.96, 4.94,
          5.92,
        ];
  return [-7.47, ...groups, 7.36].map((x) => ({
    x,
    w: side > 0 && (x === -0.13 || x === 4.36) ? 1.26 : 0.71,
  }));
}
function sleeperWindows() {
  return [
    { x: -8.13, w: 0.68 },
    ...saxCoaches.sax1047.centers
      .slice(0, 5)
      .map((x, i) => ({ x, w: i < 3 ? 1.1 : 0.99 })),
    ...[2.45, 3.58, 5.2, 6.3, 7.36, 8.28].map((x, i) => ({
      x,
      w: i < 3 ? 0.65 : 0.55,
    })),
  ];
}
function windows64(s: number) {
  return [
    { x: -7.48, w: 0.72 },
    ...saxCoaches.sax64.centers.map((x, i) => ({
      x,
      w: (i < 3 ? 1.13 : 0.99) + (s < 0 ? 0.08 : 0),
    })),
    { x: 8.24, w: 0.54 },
  ];
}
function sideTrim(s: number, key: SaxCoach) {
  if (key === 'sax24') return salonTrim(s);
  const { classes, plate, height } = saxSigns[key];
  const wallEnd = coachLayoutX(saxCoaches[key].length, E.doorBayStart);
  const divisions = borders(key);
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
    ...(key === 'sax1808' || key === 'sax64' || key === 'sax1047'
      ? []
      : classes.flatMap(([, x]) => crown(x, s))),
    ...numberPlate(plate, height, s),
  ];
}
function salonTrim(s: number) {
  const y = 1.46 * s,
    end = coachLayoutX(saxCoaches.sax24.length, E.doorBayStart);
  return [
    ...[1.34, 2.14, 3.37].map((z) =>
      box(-end, y - 0.018, z, 2 * end, 0.036, 0.04, moulding),
    ),
    ...lines(s, [-end, ...salonWalls, end]),
    ...salonWalls.map((x) =>
      box(x - 0.02, y - 0.016, 1.38, 0.04, 0.032, 1.99, moulding),
    ),
    box(
      saxSigns.sax24.plate - 0.195,
      y - 0.021,
      3.137,
      0.39,
      0.042,
      0.188,
      0xe5dfc7,
    ),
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

const partition = (x: number) =>
  box(x, -0.73, 1.3, 0.044, 2.09, 2.08, moulding);
function interior(key: SaxCoach) {
  return [
    ...(key === 'sax959' || key === 'sax961' ? [partition(-1)] : []),
    ...saxCompartments(key).flatMap(({ left, right, third, first }) => {
      const fabric = third ? 0x966437 : first ? 0x6a3641 : 0x35534e;
      return [
        partition(left),
        box(left, -0.73, 1.3, right - left, 0.045, 0.83, brown),
        ...(key === 'sax24' && right - left > 4
          ? salonTable((left + right) / 2)
          : []),
        ...(key === 'sax1047' && first
          ? sleepingBerths(left, right)
          : sides.flatMap((s) => {
              const end = s < 0 ? left + 0.07 : right - 0.07;
              return bench(end, s, third, fabric);
            })),
      ];
    }),
    partition(saxCompartments(key).at(-1)!.right),
  ];
}

function salonTable(x: number) {
  return [
    box(x - 0.74, -0.19, 2.02, 1.48, 1.12, 0.072, 0xa57443),
    ...sides.map((d) =>
      box(x + d * 0.52 - 0.055, 0.31, 1.3, 0.11, 0.11, 0.72, moulding),
    ),
    ...sides.map((d) =>
      box(x + d * 0.49 - 0.29, 1.33, 2.18, 0.58, 0.045, 0.9, 0x762e2b),
    ),
  ];
}
function sleepingBerths(left: number, right: number) {
  const width = right - left - 0.14;
  return [1.71, 2.61].flatMap((z) => [
    box(left + 0.07, -0.63, z, width, 0.72, 0.085, moulding),
    box(left + 0.07, -0.63, z + 0.085, width, 0.7, 0.085, 0xcac0a6),
    box(right - 0.43, -0.56, z + 0.17, 0.33, 0.55, 0.08, 0xeee7d6),
  ]);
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

function paint(fittings: Part[]) {
  return fittings.map((a) => ({
    ...a,
    shapes: a.shapes.map((s) =>
      s.color === E.green ? { ...s, color: brown } : s,
    ),
  }));
}

function endWindow(key: SaxCoach) {
  const last =
    key === 'sax503'
      ? 4.47
      : key === 'sax250'
        ? 6.45
        : key === 'sax1808'
          ? 7.05
          : 7.65;
  return last;
}

function borders(key: SaxCoach) {
  if (key === 'sax1047') return [-1.94, 3.22];
  if (key === 'sax64') return [-2.14, 4.15];
  const divisions =
    key === 'sax1808'
      ? []
      : key === 'sax09'
        ? [-3.075, 3.075]
        : [-2.975, 1.375];
  return divisions;
}

function saxonFrame(key: SaxCoach) {
  const frame = expressFrame(false);
  if (key !== 'sax961') return frame;
  return [
    ...frame.filter((part) => part.id !== 'express:gas-tanks'),
    ...sides.map((e) =>
      expressPart('accumulator:' + e, batteryCase(), p(e * 2.08)),
    ),
  ];
}
function batteryCase() {
  return [
    box(-0.88, -0.94, 0.57, 1.76, 1.88, 0.55, E.black),
    box(-0.92, -0.98, 1.12, 1.84, 1.96, 0.09, 0x383b35),
    ...sides.flatMap((s) => [
      box(-0.81, s * 0.955 - 0.015, 0.625, 1.62, 0.03, 0.43, 0x444740),
      ...[-0.68, 0, 0.68].map((x) =>
        box(x - 0.035, s * 0.98 - 0.018, 0.55, 0.07, 0.036, 0.66, E.black),
      ),
      ...[-0.34, 0.34].map((x) =>
        box(x - 0.08, s * 0.99 - 0.018, 0.84, 0.16, 0.036, 0.045, 0x79776b),
      ),
    ]),
  ];
}
