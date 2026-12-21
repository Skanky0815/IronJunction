import { bayStep } from '../shared/bay-coach-step';
import {
  lookout,
  windowBars,
  serviceDoor,
  doorLining,
} from './bay-baggage-details';
import { bayBaggage as B } from '../shared/bay-baggage';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { EXPRESS as E } from './express-coach-spec';
import { coachLayoutParts, coachLayoutX } from './express-coach-layout';
import { endAnchors } from './express-coach-anchors';
import { expressFrame } from './express-coach-frame';
import { expressEntrances } from './express-coach-entrances';
import { expressEnds } from './express-coach-ends';
import { coachBogies } from './express-coach-bogies';
import type { ExpressGangways } from './express-coach-gangway';
import { bayBogieFrame } from './bay-express-bogie';
import { bayGreen, paintFitting, pane } from './bay-express';
import { outline } from './bay-express-lining';
import { bayRoof } from './bay-express-roof';
import { pw4GangwayParts } from './pw4-gangways';
import { pw4Parcels } from './pw4-parcels';
import { pw4Part, PW4 } from './pw4-spec';

const ends = [-1, 1],
  green = bayGreen,
  black = E.black;
const end = coachLayoutX(B.length, E.doorBayStart);
const doors = [-0.3, 3.8];
export const baggagePlate = {
  mark: 'bayern' as const,
  x: -2.02,
  y: 1.53,
  z: 2.6,
  height: 0.74,
};
export function bayBaggageAnchors() {
  return Object.fromEntries(
    ends.flatMap((e) => [
      ...doors.map(
        (x, i) => [`loading:${e}:${i}`, p(x, e * 1.505, 1.3)] as const,
      ),
      ...endAnchors(e).map(
        ([id, a]) =>
          [
            id,
            id.startsWith('shunter:')
              ? bayStep(B.length, e)
              : {
                  ...a,
                  x: id.startsWith('bogie:')
                    ? e * B.pivot
                    : coachLayoutX(B.length, a.x),
                },
          ] as const,
      ),
    ]),
  );
}
function fittings() {
  const parts = coachLayoutParts(B.length, [
    ...expressFrame(false),
    ...expressEntrances('ab4u'),
    ...expressEnds('ab4u').filter((a) => !a.id.startsWith('express:gangway:')),
  ]);
  return [
    ...parts.map(paintFitting),
    ...coachBogies(B.pivot, B.base, true, bayBogieFrame),
  ].map((part) => ({
    ...part,
    id: part.id.replace('express', 'pw4'),
    parent: part.parent?.replace('express', 'pw4'),
  }));
}
export function bayBaggageParts(
  open: number,
  loaded: boolean,
  connections: ExpressGangways,
  doorSide = 0,
): Part[] {
  return [
    { id: 'pw4', origin: p(), shapes: [], anchors: bayBaggageAnchors() },
    ...fittings(),
    ...pw4GangwayParts('bay06', connections),
    pw4Part('roof', [...bayRoof('bay06', end, 1.505, green), ...lookout(end)]),
    pw4Part('office', [
      box(-4.42, -1.42, 1.3, 0.06, 2.02, 2.13, 0x765d46),
      box(-6.7, -1.33, 2, 1.85, 0.52, 0.08, 0x845d39),
    ]),
    ...ends.flatMap((side) => [
      pw4Part('wall:' + side, wall(side)),
      ...doors.map((x, i) =>
        slidingDoor(x, i, side, doorSide === 0 || side === doorSide ? open : 0),
      ),
    ]),
    ...(loaded ? pw4Parcels(doors) : []),
  ];
}
function wall(side: number) {
  const y = side * 1.505;
  return [
    ...section(
      -end,
      -1.11,
      y,
      side > 0 ? [-6.08, -4.7, -3.01] : [-5.48, -3.01],
    ),
    ...(side < 0 ? serviceDoor(y) : []),
    ...section(0.51, 2.99, y, [1.75]),
    ...section(4.61, end, y, [5.83]),
    ...doorTracks(side),
    ...[1.32, 3.36].map((z) =>
      box(-end, y + side * 0.01 - 0.02, z, 2 * end, 0.04, 0.045, black),
    ),
    ...[-3.01, 5.83].map((x) =>
      box(x - 0.39, y + side * 0.03 - 0.02, 1.92, 0.78, 0.04, 0.21, 0xd3cbb6),
    ),
  ];
}
function section(a: number, b: number, y: number, xs: number[]) {
  const face = y + Math.sign(y) * 0.012;
  const panel = wallPanel(y);
  let last = a;
  const windows = xs.flatMap((x) => {
    const post = panel(last, x - 0.26, 2.32, 0.82);
    last = x + 0.26;
    return [
      post,
      ...pane(x, 0.52, y, 2.32, 3.14, false),
      ...(x === -3.01 || x === 5.83 || x === -6.08
        ? windowBars(x, y, false)
        : []),
      ...outline(face, x - 0.33, x + 0.33, 2.24, 3.23, 0.045),
      ...outline(face, x - 0.33, x + 0.33, 1.4, 2.19, 0.045),
    ];
  });
  const edges = [a, ...xs.flatMap((x) => [x - 0.35, x + 0.35]), b];
  return [
    panel(a, b, 1.3, 1.02),
    panel(a, b, 3.14, 0.29),
    ...windows,
    panel(last, b, 2.32, 0.82),
    ...edges.flatMap((l, i) =>
      i % 2
        ? []
        : outline(face, l + 0.035, edges[i + 1] - 0.035, 1.4, 3.26, 0.045),
    ),
  ];
}
function slidingDoor(x: number, i: number, side: number, open: number) {
  const y = side * 1.605;
  const slab = (a: number, z: number, w: number, h: number) =>
    box(a, y - 0.04, z, w, 0.08, h, green, 'coachPaint');
  const shapes = [
    slab(-0.84, 1.295, 1.68, 1.025),
    slab(-0.84, 3.12, 1.68, 0.08),
    ...ends.map((s) => slab(s < 0 ? -0.84 : 0.275, 2.32, 0.565, 0.8)),
    ...pane(0, 0.55, y + side * 0.04, 2.32, 3.12, true, 0x121414),
    ...doorLining(y + side * 0.045),
    ...windowBars(0, y + side * 0.04, true),
    ...ends.map((s) =>
      tube(
        p(s * 0.76, y + side * 0.09, 1.67),
        p(s * 0.76, y + side * 0.09, 2.4),
        0.021,
        black,
      ),
    ),
    box(-0.49, y + side * 0.06 - 0.02, 1.5, 0.05, 0.04, 0.29, black),
  ];
  return {
    ...pw4Part(
      'sliding-door:' + side + ':' + i,
      shapes,
      p(x + open * PW4.doorTravel),
    ),
    anchors: { hinge: p(0, y, 1.3) },
  };
}

function doorTracks(side: number) {
  return doors.flatMap((x) => [
    box(
      x - 0.81,
      side * 1.46 - 0.045,
      3.19,
      1.62,
      0.09,
      0.24,
      green,
      'coachPaint',
    ),
    box(x - 0.9, side * 1.56 - 0.055, 3.22, 3.45, 0.11, 0.056, black),
    box(x - 0.84, side * 1.52 - 0.145, 0.91, 1.68, 0.29, 0.07, black),
    ...ends.map((s) =>
      tube(
        p(x + s * 0.71, side * 1.5, 0.94),
        p(x + s * 0.71, side * 1.33, 1.27),
        0.03,
        black,
      ),
    ),
  ]);
}
function wallPanel(y: number) {
  return (l: number, r: number, z: number, h: number) =>
    box(
      l,
      y - Math.sign(y) * 0.045 - 0.045,
      z,
      r - l,
      0.09,
      h,
      green,
      'coachPaint',
    );
}
