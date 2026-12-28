import { glazed } from './wagon-glass';
import { saxLateBaggage } from '../shared/sax-baggage';
import { saxBaggage as g } from '../shared/sax-baggage';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { pw4Part, PW4 as P } from './pw4-spec';
import { pw4Frame } from './pw4-frame';
import { pw4Anchors } from './pw4-anchors';
import { pw4Ends, pw4SidePanel } from './pw4-ends';
import { pw4WindowBay } from './pw4-windows';
import { pw4SlidingDoors } from './pw4-doors';
import { pw4Parcels } from './pw4-parcels';
import { pw4GangwayParts } from './pw4-gangways';
import type { ExpressGangways } from './express-coach-gangway';
import { profileRibbon } from './profile-solids';
import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import type { Container } from './scene';
import { saxBaggageRoof, saxHalf } from './sax-baggage-roof';

const sides = [-1, 1],
  brown = 0x79442d,
  trim = 0x502e20,
  iron = 0x292a28;
export function saxBaggageParts(
  open: number,
  loaded: boolean,
  connections: ExpressGangways,
  side: number,
  late = false,
) {
  return [
    { id: 'pw4', origin: p(), shapes: [], anchors: pw4Anchors(g.pivot) },
    ...pw4Frame(true, g.pivot, saxHalf, g.taper),
    pw4Part(
      'floor',
      profileRibbon(
        [-P.end, -P.taperEnd, -g.taper, g.taper, P.taperEnd, P.end],
        (x) => -saxHalf(x) + 0.04,
        (x) => saxHalf(x) - 0.04,
        P.floor,
        0.08,
        0x645441,
        'platformWood',
      ),
    ),
    ...paintedBody(open, side, late),
    ...pw4GangwayParts(late ? 'sax241b' : 'sax241a', connections),
    ...saxBaggageRoof(late ? green : brown, late ? saxLateBaggage.lookout : 0),
    pw4Part('interior', interior(late)),
    pw4Part('tank-supports', supports()),
    ...(loaded ? pw4Parcels(g.doors) : []),
  ];
}
function wall(s: number, late: boolean) {
  const bays = late ? lateBays : windowBays;
  return [
    ...bays.flatMap(([a, b, x]) =>
      pw4WindowBay(a, b, s, x, x === 0 ? 0.65 : 0.73, false).map((shape) => {
        const dy = s * (g.half - 1.445);
        if (shape.kind === 'box')
          return { ...shape, from: { ...shape.from, y: shape.from.y + dy } };
        return {
          ...shape,
          from: { ...shape.from, y: shape.from.y + dy },
          to: { ...shape.to, y: shape.to.y + dy },
        };
      }),
    ),
    ...bays.flatMap(([, , x]) => (x ? grille(x, s) : [])),
    ...g.doors.flatMap((x) => doorway(x, s)),
    ...[
      -6.1, -5.27, -4.32, -2.68, -1.7, -0.89, -0.41, 0.41, 0.89, 1.7, 2.68,
      4.32, 5.27, 6.1,
    ]
      .filter((x) => !late || Math.abs(x) !== 0.89)
      .map((x) =>
        box(x - 0.017, s * 1.438 - 0.015, 1.3, 0.034, 0.03, 2.06, trim),
      ),
    ...sides.flatMap((e) => (late && e < 0 ? [] : taperPosts(s, e))),
    ...(late && s > 0 ? [] : stove(s)),
  ];
}
function taperPosts(s: number, e: number) {
  return [6.82, 7.53, 7.94].map((x) =>
    box(
      e * x - 0.018,
      s * (saxHalf(x) + 0.008) - 0.018,
      1.3,
      0.036,
      0.036,
      2.06,
      trim,
    ),
  );
}
function doorway(x: number, s: number) {
  return [
    box(x - 0.8, s * 1.38 - 0.049, 3.17, 1.6, 0.098, 0.19, brown, 'coachPaint'),
    ...[1.29, 3.22].map((z) =>
      box(x - 0.87, s * 1.485 - 0.075, z, 3.4, 0.15, 0.055, iron),
    ),
    box(x - 0.96, s * 1.46 - 0.115, 0.98, 1.92, 0.23, 0.055, iron),
    ...[-0.74, 0.74].map((d) =>
      tube(p(x + d, s * 1.28, 1.24), p(x + d, s * 1.46, 0.99), 0.025, iron),
    ),
  ];
}
function stove(s: number) {
  const x = s * 5.7;
  return [
    box(x - 0.26, s * 1.44 - 0.018, 1.38, 0.52, 0.036, 0.61, trim),
    box(x - 0.23, s * 1.46 - 0.01, 1.41, 0.46, 0.02, 0.55, brown),
    ...[-0.14, -0.047, 0.047, 0.14].map((dx) =>
      box(x + dx - 0.022, s * 1.479 - 0.008, 1.68, 0.044, 0.016, 0.205, iron),
    ),
  ];
}
function interior(late: boolean) {
  const center = late ? saxLateBaggage.lookout : 0;
  return sides.flatMap((e) => [
    ...sides.map((s) =>
      box(
        center + e * 0.88 - 0.03,
        s > 0 ? 0.41 : late ? -0.98 : -1.35,
        1.3,
        0.06,
        late ? 0.57 : 0.94,
        2.05,
        0x67452e,
        'wagonInteriorWood',
      ),
    ),
    box(center + e * 0.88 - 0.03, -0.41, 3.08, 0.06, 0.82, 0.28, 0x67452e),
    ...bench(center, e, late),
  ]);
}
function bench(center: number, e: number, late: boolean) {
  return [
    box(
      center - 0.83,
      e * (late ? 0.77 : 1.1) - 0.2,
      1.7,
      1.66,
      0.4,
      0.13,
      0x5a3727,
      'wagonInteriorWood',
    ),
    ...[-0.65, 0.65].map((x) =>
      box(
        center + x - 0.035,
        e * (late ? 0.77 : 1.08) - 0.035,
        1.3,
        0.07,
        0.07,
        0.4,
        trim,
      ),
    ),
  ];
}
function grille(x: number, s: number) {
  const at = (dx: number, z: number) => p(x + dx, s * 1.484, z);
  const strip = (dx: number, z: number, w: number, h: number) =>
    surface(
      [at(dx, z), at(dx + w, z), at(dx + w, z + h), at(dx, z + h)],
      0x635846,
    );
  return [
    ...[-0.24, -0.12, 0, 0.12, 0.24].map((dx) =>
      strip(dx - 0.009, 2.13, 0.018, 0.94),
    ),
    ...[2.26, 2.42, 2.58, 2.74, 2.9].map((z) => strip(-0.355, z, 0.71, 0.013)),
  ];
}
export function saxDoorLabels(
  root: Container,
  angle: number,
  flat: boolean,
  index: number,
  s: number,
  number = g.number,
) {
  const x = g.doors[index],
    y = 1.575;
  const labels = wagonLegends(
    root,
    angle,
    flat,
    { mark: 'saxonCrown', x, y, z: 2.79, height: 0.19 },
    1,
    0,
    [s],
  );
  for (const [text, z, size] of doorText(number))
    if (text)
      labels.add(
        { text, font: 'plain', fill: 0xe9c277, anchor: [0.5, 0.5] },
        wallSpec(p(x, s * y, z), angle, s, size / 32),
      );
  labels.mount();
}

function paintedBody(open: number, side: number, late: boolean) {
  return [
    ...pw4Ends('gangway', g.taper, g.half, late ? cab : undefined),
    ...sides.map((s) => pw4Part('side:' + s, wall(s, late))),
    ...pw4SlidingDoors(open, side, g.doors, false),
  ].map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) => ({
      ...shape,
      color:
        shape.color === P.paint || shape.color === brown
          ? late
            ? green
            : brown
          : shape.color === P.trim || shape.color === trim
            ? late
              ? 0x25312a
              : trim
            : shape.color,
    })),
  }));
}

const windowBays = [
  [-g.taper, -4.3, -4.85],
  [-2.7, -0.89, -2.14],
  [-0.89, 0.89, 0],
  [0.89, 2.7, 2.14],
  [4.3, g.taper, 4.85],
];

function supports() {
  return [-2.32, 0, 2.32].flatMap((x) => [
    box(x - 0.045, -0.87, 0.445, 0.09, 1.74, 0.055, iron),
    ...sides.map((s) =>
      box(x - 0.035, s * 0.82 - 0.03, 0.5, 0.07, 0.06, 0.74, iron),
    ),
  ]);
}

const green = 0x394638;
const lateBays = [
  windowBays[0],
  [-2.7, 0, -1.34],
  [0, 2.7, 1.34],
  windowBays[4],
];
function cab(s: number) {
  const at = (x: number, z: number) => p(x, s * saxHalf(x), z);
  const panel = (a: number, b: number, l: number, h: number) =>
    pw4SidePanel([at(a, l), at(b, l), at(b, h), at(a, h)], s);
  const a = -7.325,
    b = -6.675,
    l = 2.44,
    h = 3.14;
  const corners = [at(a, l), at(b, l), at(b, h), at(a, h)];
  return [
    ...panel(-P.taperEnd, a, P.floor, P.eaves),
    ...panel(b, -g.taper, P.floor, P.eaves),
    ...panel(a, b, P.floor, l),
    ...panel(a, b, h, P.eaves),
    glazed(surface(s > 0 ? corners.toReversed() : corners, P.glass)),
    ...corners.map((v, i) => tube(v, corners[(i + 1) % 4], 0.027, trim)),
  ];
}

function doorText(number: string) {
  return [
    ['K.Sächs.Sts.E.B.', 2.57, 0.135],
    [number.match(/\d+$/)?.[0] ?? '', 2.37, 0.14],
    ['Pü', 2.17, 0.13],
    ['E', 1.99, 0.105],
  ] as const;
}
