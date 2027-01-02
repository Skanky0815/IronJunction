import { entryGate } from './local-platform';
import { foldedBridge } from './local-gangway';
import { isPrussianPlatform } from '../shared/prussian-three-axle';
import { bayPanelLines } from './bay-express-lining';
import { bayGreen as green, paintFitting, pane } from './bay-express';
import {
  type PlatformEnds,
  closedEnd,
  prussianDoors,
  prussianSide,
  prussianEnd,
  prussianRoof,
} from './prussian-platform-coach';
import { bayRoofColor } from './bay-express-roof';
import { salonParts } from './old-salon';
import {
  threeAxle,
  isSaloon,
  type ThreeAxle,
} from '../shared/three-axle-coaches';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { expressPart, EXPRESS as E } from './express-coach-spec';
import { expressAnchors } from './express-coach-anchors';
import { coachLayoutParts, coachLayoutX } from './express-coach-layout';

import { expressFrame } from './express-coach-frame';
import { expressEntrances } from './express-coach-entrances';

import { fixedAxle } from './sax-early';
import { saxEnd } from './sax-express-roof';
const sides = [-1, 1];
type PlatformBody = {
  ends: PlatformEnds;
  wall: (side: number, end: number) => Part['shapes'];
  interior: Part['shapes'];
  pivot?: number;
};
export function regionalCoach(key: ThreeAxle, body?: PlatformBody): Part[] {
  if (isSaloon(key)) return salonParts(key);
  const car = threeAxle[key],
    pr = isPrussianPlatform(key);
  const end = coachLayoutX(car.length, E.doorBayStart);
  const ends = body?.ends ?? 'mixed';
  return [
    { id: 'express', origin: p(), shapes: [], anchors: expressAnchors(key) },
    ...(pr ? platformParts(ends, end) : []),
    ...regionalFittings(car.length, pr, end),
    ...[-1, 0, 1].flatMap((i) => fixedAxle(i, body?.pivot ?? car.pivot, pr)),
    ...sides.flatMap((s) => [
      expressPart(
        'wall:' + s,
        pr ? (body?.wall ?? prussianSide)(s, end) : bavarianSide(s, end),
      ),
      expressPart(
        'end-wall:' + s,
        pr ? prussianEnd(s, end, ends) : saxEnd(s, green, end + 1.04),
      ),
    ]),
    ...(pr ? prussianRoof(end, ends) : [expressPart('roof', barrel(end))]),
    expressPart('interior', body?.interior ?? seats(key)),
    gasTanks(),
  ];
}
function platformParts(ends: PlatformEnds, end: number) {
  return sides.flatMap((s) => {
    const closed = closedEnd(ends, s);
    const entrances = closed
      ? prussianDoors(end, s)
      : sides.map((d) => {
          const gate = entryGate(s, d, end, end + 1.055);
          return {
            ...expressPart(
              'entry-door:' + s + ':' + d,
              gate.shapes,
              gate.origin,
            ),
            drive: 'entry:' + s + ':' + d,
          };
        });
    const x = end + (closed ? 1.17 : 1.02);
    return [
      ...entrances,
      expressPart('gangway:' + s, foldedBridge(), p(s * x)),
    ];
  });
}
function regionalFittings(length: number, pr: boolean, end: number) {
  const gear = expressFrame(false, true, false).filter(
    (a) => a.id !== 'express:gas-tanks',
  );
  const fittings = coachLayoutParts(
    length,
    pr ? gear : [...gear, ...expressEntrances('ab4u')],
  );
  return pr
    ? fittings.map((part) => prussianFloor(part, end))
    : fittings.map(paintFitting);
}
function prussianFloor(part: Part, end: number): Part {
  if (part.id !== 'express:floor') return part;
  return {
    ...part,
    shapes: [
      box(-end, -1.42, 1.22, 2 * end, 2.84, 0.08, E.black),
      ...sides.map((s) =>
        box(s * (end + 0.53) - 0.53, -1.36, 1.22, 1.06, 2.72, 0.08, E.black),
      ),
    ],
  };
}
function bavarianPanels(s: number) {
  const panels = threeAxle.bay1270.centers.map((x) => ({
    x,
    width: x < -4 ? 0.7 : x > 3 ? (s < 0 ? 0.94 : 1.04) : s < 0 ? 1.23 : 1.37,
  }));
  panels.push({ x: 4.77, width: 0.395 });
  return panels;
}
function bayWindows(y: number, panels: ReturnType<typeof bavarianPanels>) {
  return panels.flatMap(({ x, width }) =>
    y > 0 && width > 1
      ? sides.map((d) => ({
          x: x + (d * (width + 0.13)) / 4,
          width: (width - 0.13) / 2,
        }))
      : [{ x, width }],
  );
}
function bavarianSide(s: number, end: number) {
  const y = s * 1.525,
    panels = bavarianPanels(s);
  const windows = bayWindows(y, panels);
  const wall = (l: number, r: number, z: number, h: number) =>
    box(l, y - (s > 0 ? 0.09 : 0), z, r - l, 0.09, h, green, 'coachPaint');
  let edge = -end;
  const row = windows.flatMap(({ x, width }) => {
    const post = wall(edge, x - width / 2, 2.18, 0.93);
    edge = x + width / 2;
    return [post, ...pane(x, width, y, 2.18, 3.11, x > 4.7)];
  });
  return [
    wall(-end, end, 1.3, 0.88),
    wall(-end, end, 3.11, 0.32),
    ...row,
    wall(edge, end, 2.18, 0.93),
    ...bayPanelLines(panels, end, y, 2.18, 3.11),
    ...[1.34, 3.375].map((z) =>
      box(-end, y + s * 0.012 - 0.015, z, end * 2, 0.03, 0.032, E.black),
    ),
  ];
}
function barrel(end: number) {
  const span = end + 1.16;
  const at = (s: number, i: number) =>
    p(span * s, (1.59 * i) / 10, 3.98 - 0.56 * (i / 10) ** 2);
  return [
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [at(-1, i - 10), at(1, i - 10), at(1, i - 9), at(-1, i - 9)],
        bayRoofColor,
        'roofingFelt',
      ),
    ),
    ...sides.flatMap((s) => [
      surface(
        Array.from({ length: 21 }, (_, i) => at(s, s * (i - 10))),
        green,
      ),
      tube(at(-1, s * 10), at(1, s * 10), 0.026, E.black),
    ]),
    ...threeAxle.bay1270.centers.flatMap((x) => [
      tube(p(x, 0, 3.95), p(x, 0, 4.07), 0.07, E.black),
      tube(p(x, 0, 4.07), p(x, 0, 4.1), 0.115, E.black),
    ]),
  ];
}
function seats(key: ThreeAxle) {
  const pr = isPrussianPlatform(key);
  return threeAxle[key].centers.flatMap((x) => {
    const width = pr ? 1.12 : 2.08;
    const color = pr && x > -1.6 ? 0x9d694b : 0x5a3830;
    return (pr ? [-0.82, 0.82] : [0.32]).flatMap((y) =>
      sides.flatMap((s) => [
        box(x + s * 0.44 - 0.24, y - width / 2, 1.55, 0.48, width, 0.19, color),
        box(x + s * 0.64 - 0.045, y - width / 2, 1.7, 0.09, width, 0.62, color),
      ]),
    );
  });
}

function gasTanks() {
  return expressPart('gas-tanks', [
    tube(p(0.66, 0, 0.78), p(2.99, 0, 0.78), 0.2, E.black),
    ...[1, 2.7].map((x) => box(x, -0.05, 0.93, 0.06, 0.1, 0.32, E.black)),
  ]);
}
