import { brakeCabInterior } from './brake-cab-interior';
import {
  regionalExpress as badExpress,
  badCompartments,
  type BadExpress,
} from '../shared/bad-express';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { EXPRESS as E, expressPart } from './express-coach-spec';
import { expressAnchors } from './express-coach-anchors';
import { coachLayoutParts, coachLayoutX } from './express-coach-layout';
import { expressFrame } from './express-coach-frame';
import { expressEntrances } from './express-coach-entrances';
import { expressEnds } from './express-coach-ends';
import { coachBogies } from './express-coach-bogies';
import { pane } from './bay-express';
import { archedRoof, bayRoofColor } from './bay-express-roof';
import { WAGON_GLASS_ALPHA } from './wagon-glass';
const green = 0x465f51,
  trim = 0x293d34,
  silver = 0xd2d1c6;
const sides = [-1, 1];
export function badParts(v: BadExpress) {
  const parts = regionalParts(v);
  if (!['elAbb97', 'elPp04', 'oldABC'].includes(v)) return parts;
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes.map((s) =>
      s.color === green
        ? { ...s, color: 0x384c39 }
        : s.color === silver
          ? { ...s, color: 0x99978c }
          : s,
    ),
  }));
}
const isPack = (v: BadExpress) => v === 'badPw06' || v === 'elPp04';
function regionalParts(v: BadExpress): Part[] {
  const { length, pivot } = badExpress[v];
  const end = coachLayoutX(length, E.doorBayStart);
  const fittings = coachLayoutParts(length, [
    ...expressFrame(false, false, true, pivot - 1.6),
    ...expressEntrances('ab4u'),
    ...expressEnds('ab4u'),
  ]);
  return [
    { id: 'express', origin: p(), shapes: [], anchors: expressAnchors(v) },
    ...fittings.map((part) => ({
      ...part,
      shapes: part.shapes.map((s) =>
        s.color === E.green ? { ...s, color: green } : s,
      ),
    })),
    ...coachBogies(pivot, 2.5, false),
    brakeCabInterior(
      'express:hand-brake',
      'express',
      isPack(v)
        ? p(-end + 1.1975, 0.87, E.floor)
        : p(-end - 0.49, 0.54, E.floor),
    ),
    ...sides.map((side) => expressPart('wall:' + side, wall(v, end, side))),
    expressPart('roof', roof(v, end)),
    ...(isPack(v) ? van(end, v) : [expressPart('interior', seats(v))]),
  ];
}
function windows(v: BadExpress, side: number) {
  if (isPack(v))
    return (
      v === 'elPp04' ? [-5.76, -4.2, 0, 4.2] : [-6.91, -4.95, 0, 4.95]
    ).map((x) => ({
      x,
      width: 0.65,
      frosted: false,
    }));
  const bays = badCompartments(v);
  const small = (x: number) => ({ x, width: 0.54, frosted: side === 1 });
  return [
    ...(v === 'oldABC'
      ? [small(-7.65)]
      : v === 'elAbb97'
        ? [small(-7.12)]
        : [small(-7.49), { x: -6.75, width: 0.57, frosted: false }]),
    ...bays.map(({ x, grade }) => ({
      x,
      width: side < 0 ? 1.14 : grade === 3 ? 1 : 1.12,
      frosted: false,
    })),
    small(v === 'oldABC' ? 7.64 : v === 'elAbb97' ? 7.12 : 7.5),
  ];
}
function wall(v: BadExpress, end: number, side: number) {
  const y = side * E.halfWidth,
    sill = 2.2,
    top = 3.19;
  const panel = (a: number, b: number, z: number, h: number) =>
    box(a, y - (side > 0 ? 0.09 : 0), z, b - a, 0.09, h, green, 'coachPaint');
  if (isPack(v)) return vanWall(end, side, v);
  let cursor = -end;
  const bays = windows(v, side).flatMap(({ x, width, frosted }) => {
    const post = panel(cursor, x - width / 2, sill, top - sill);
    cursor = x + width / 2;
    return [post, ...pane(x, width, y, sill, top, frosted, trim)];
  });
  return [
    panel(-end, end, E.floor, sill - E.floor),
    panel(-end, end, top, E.eaves - top),
    ...bays,
    panel(cursor, end, sill, top - sill),
    ...[1.32, 2.15, 3.39].map((z) =>
      box(-end, y - 0.022, z, end * 2, 0.044, 0.035, trim),
    ),
  ];
}
function seats(v: BadExpress) {
  const bays = badCompartments(v);
  return [
    ...bays.flatMap(({ x, width, grade }) => {
      const color = [0, 0x793f36, 0x35524b, 0x93724c][grade];
      return [
        box(x - width / 2, -0.6, 1.31, 0.035, 1.96, 2.1, 0x735538),
        ...sides.flatMap((s) => {
          const u = x + s * (width / 2 - 0.07);
          return [
            box(u - (s > 0 ? 0.46 : 0), -0.55, 1.44, 0.46, 1.84, 0.31, color),
            box(u - (s > 0 ? 0.08 : 0), -0.55, 1.75, 0.08, 1.84, 0.67, color),
          ];
        }),
      ];
    }),
    box(
      bays.at(-1)!.x + bays.at(-1)!.width / 2,
      -0.6,
      1.31,
      0.035,
      1.96,
      2.1,
      0x735538,
    ),
  ];
}
function roof(v: BadExpress, end: number) {
  const pack = isPack(v),
    crown = pack ? 3.72 : 3.88;
  const shell = badRoof(end, crown, pack);
  const vents = pack
    ? v === 'elPp04'
      ? [-4.15, 0, 4.15]
      : [-4.8, 0, 4.8]
    : badCompartments(v).map((b) => b.x);
  return [
    ...shell,
    ...vents.flatMap((x) => [
      tube(p(x, 0, crown - 0.02), p(x, 0, crown + 0.12), 0.074, E.black),
      tube(p(x, 0, crown + 0.12), p(x, 0, crown + 0.16), 0.1, E.black),
      ...(pack
        ? []
        : sides.map((s) =>
            tube(
              p(x, s * 0.73, crown - 0.1),
              p(x, s * 0.73, crown + 0.05),
              0.082,
              0x565c55,
            ),
          )),
    ]),
    ...sides
      .filter((s) => !pack || s > 0)
      .map((s) => hatch(s * (end - 0.45), crown)),
  ];
}
function van(end: number, v: BadExpress) {
  const offset = v === 'elPp04' ? 1.155 : 0;
  return [
    expressPart('roof-lookout', lookout(-end)),
    ...sides.flatMap((side) =>
      sides.map((s) => expressPart('cargo:' + side + ':' + s, cargo(side, s))),
    ),
    cargoGuides(),
    expressPart('office', [
      box(-6.07 + offset, -1.34, 1.31, 0.05, 2.05, 2.1, trim),
      box(-7.4 + offset, -1.33, 1.31, 1.25, 0.49, 0.78, 0x775236),
    ]),
    ...sides.map((side) =>
      expressPart(
        'louvres:' + side,
        Array.from({ length: 12 }, (_, i) =>
          box(
            5.58 - offset + i * 0.1,
            side * 1.454 - 0.009,
            1.98,
            0.044,
            0.018,
            0.25,
            E.black,
          ),
        ),
      ),
    ),
  ];
}
function cargoGuides() {
  return expressPart(
    'cargo-guides',
    sides.flatMap((s) =>
      sides.flatMap((side) =>
        [1.33, 3.28].map((z) =>
          box(
            s * 1.94 - 1.48,
            side * 1.49 - 0.056,
            z,
            2.96,
            0.112,
            0.055,
            trim,
          ),
        ),
      ),
    ),
  );
}
function cargo(side: number, s: number) {
  const x = s * 2.65,
    y = side * 1.49;
  return [
    box(x - 0.72, y - 0.04, 1.35, 1.44, 0.08, 1.94, green, 'coachPaint'),
    ...sides.map((d) =>
      box(x + d * 0.69 - 0.019, y - 0.051, 1.37, 0.038, 0.102, 1.88, trim),
    ),
    tube(
      p(x + s * 0.56, y + side * 0.09, 2.15),
      p(x + s * 0.56, y + side * 0.09, 2.48),
      0.025,
      E.black,
    ),
    ...[2.15, 2.48].map((z) =>
      tube(
        p(x + s * 0.56, y, z),
        p(x + s * 0.56, y + side * 0.09, z),
        0.022,
        E.black,
      ),
    ),
  ];
}
function lookout(start: number) {
  const rim = (x: number, i: number) => {
    const a = (i * Math.PI) / 16;
    return p(x, 1.53 * Math.sin(a), 3.49 + 0.68 * Math.cos(a));
  };
  const arc = Array.from({ length: 16 }, (_, i) => i - 8);
  return [
    ...arc.map((i) =>
      surface(
        [
          rim(start, i),
          rim(start + 2, i),
          rim(start + 2, i + 1),
          rim(start, i + 1),
        ],
        silver,
        'wagonRoof',
      ),
    ),
    ...sides.flatMap((s) => [
      box(start, s * 1.5 - 0.027, 3.415, 2, 0.054, 0.09, silver, 'wagonRoof'),
      ...lookoutVents(start + 1 + s * 0.47),
      ...lookoutFace(start + 1 + s * 0.94, s),
    ]),
  ];
}
function lookoutVents(x: number) {
  return [
    tube(p(x, 0, 4.16), p(x, 0, 4.26), 0.052, silver),
    tube(p(x, 0, 4.26), p(x, 0, 4.29), 0.08, silver),
  ];
}
function lookoutProfile(x: number) {
  return (i: number, top: boolean, offset = 0) => {
    const a = (i * Math.PI) / 16;
    return p(
      x,
      1.515 * Math.sin(a),
      (top ? 3.49 : 3.42) + (top ? 0.68 : 0.3) * Math.cos(a) + offset,
    );
  };
}
function lookoutStrip(side: number) {
  return (
    a: ReturnType<typeof p>,
    b: typeof a,
    c: typeof a,
    d: typeof a,
    glass = false,
  ) => {
    const points = side > 0 ? [a, b, c, d] : [d, c, b, a];
    return glass
      ? { ...surface(points, 0x829694, 'litGlass'), alpha: WAGON_GLASS_ALPHA }
      : surface(points, trim, 'coachPaint');
  };
}
function lookoutFace(x: number, side: number) {
  const at = lookoutProfile(x),
    strip = lookoutStrip(side);
  const cuts = [
    -8, -7, -6, -5, -4, -3, -2, -1.7, -1.4, -1, 0, 1, 1.4, 1.7, 2, 3, 4, 5, 6,
    7, 8,
  ];
  return cuts.slice(1).flatMap((b, j) => {
    const a = cuts[j],
      mid = Math.abs((a + b) / 2);
    const low = at(a, false),
      next = at(b, false);
    const high = at(a, true),
      last = at(b, true);
    if (mid > 5 || (mid > 1.4 && mid < 1.7))
      return [strip(low, next, last, high)];
    const l = at(a, false, 0.045),
      r = at(b, false, 0.045),
      u = at(a, true, -0.065),
      v = at(b, true, -0.065);
    return [
      strip(low, next, r, l),
      strip(l, r, v, u, true),
      strip(u, v, last, high),
    ];
  });
}
function bars(x: number, y: number, sill: number, top: number) {
  return Array.from({ length: 7 }, (_, i) =>
    box(
      x - 0.25 + i * 0.08,
      y - 0.009,
      sill,
      0.019,
      0.018,
      top - sill,
      0x93978d,
    ),
  );
}
function hatch(x: number, z: number) {
  return box(x - 0.25, -0.41, z - 0.025, 0.5, 0.82, 0.066, 0xa6a89e);
}
function badRoof(end: number, crown: number, pack: boolean) {
  return archedRoof(
    end,
    1.45,
    green,
    crown,
    [],
    false,
    pack ? [-end + 0.06, -end + 1.94] : undefined,
  ).map((s) =>
    s.color === bayRoofColor
      ? { ...s, color: silver, material: 'wagonRoof' as const }
      : s,
  );
}
function vanWall(end: number, side: number, v: BadExpress) {
  const y = side * E.halfWidth;
  const panel = (a: number, b: number, z: number, h: number) =>
    box(a, y - (side > 0 ? 0.09 : 0), z, b - a, 0.09, h, green, 'coachPaint');
  const shapes: Part['shapes'] = [
    panel(-end, end, 3.28, 0.15),
    panel(-end, end, E.floor, 0.05),
  ];
  const openings = [
    ...windows(v, side).map((w) => ({ ...w, door: false })),
    ...sides.map((s) => ({ x: s * 2.65, width: 1.36, door: true })),
  ].sort((a, b) => a.x - b.x);
  let cursor = -end;
  for (const { x, width, door } of openings) {
    const a = x - width / 2,
      b = x + width / 2;
    shapes.push(panel(cursor, a, 1.35, 1.93));
    if (!door)
      shapes.push(
        panel(a, b, 1.35, 1.01),
        panel(a, b, 3.19, 0.09),
        ...pane(x, width, y, 2.36, 3.19, false, trim),
        ...(x > (v === 'elPp04' ? -5 : -6) ? bars(x, y, 2.36, 3.19) : []),
      );
    cursor = b;
  }
  shapes.push(panel(cursor, end, 1.35, 1.93));
  return shapes;
}
export function badDoorShift(
  wall: number,
  end: number,
  open: number,
  side: number,
) {
  return side === 0 || side === wall
    ? -end * 1.44 * Math.min(1, Math.max(0, open))
    : 0;
}
