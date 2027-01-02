import { G51, G54, S1 } from '../shared/s1-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { compoundCabSide, compoundFloor, compoundFront } from './g54-details';
import { cabDeck } from './g51-model';
import { uprightRevolve, sidePrism } from './g3-shapes';
import { g3CabFront } from './g3-cab-front';
import { roof } from './g3-cab';
import { windowCorners } from './s1-cab';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { CAB_FLOOR } from './cab-interior';
import { panelContour, panelFrame } from './prussian-panel';
import { ruhrBand } from './p1-lining';
import {
  backhead,
  chamber,
  chamberDoor,
  firebox,
  sandBox,
  pump,
} from './s1-body';

const g = G51;
const sides = [-1, 1];

const shiftCab = (p: Part) => ({
  ...p,
  origin: { ...p.origin, x: p.origin.x + g.cabShift },
});
export function lifted(part: Part, g = G51) {
  const dx = part.id.includes('smokebox') ? g.chamberShift : 0;
  return {
    ...part,
    origin: point(
      part.origin.x + dx,
      part.origin.y,
      part.origin.z + g.boilerZ - 2,
    ),
  };
}

const sill = 2.39,
  head = 3.17,
  span = 0.5;
const rearWindow = -1.045,
  frontWindow = -0.385;

function lowerWall(s: number) {
  const bottom: [number, number][] = [
    [-1.32, 1.16],
    ...cabDeck.slice(1).map(([x, z]): [number, number] => [x - g.cabShift, z]),
    [0.446, 1.32],
  ];
  return bottom
    .slice(1)
    .flatMap((b, i) =>
      sidePrism(
        [bottom[i], b, [b[0], sill], [bottom[i][0], sill]],
        s * 1.33 + 0.02,
        s * 1.33 - 0.02,
        c.green,
      ),
    );
}
function cabSide(s: number) {
  const y = s * 1.33;
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, y - 0.02, z, w, 0.04, h, c.green);
  return g3Part('cab-side:' + s, [
    ...lowerWall(s),
    wall(-1.32, 1.766, head, 3.489 - head),
    wall(-1.32, rearWindow + 1.32, sill, head - sill),
    wall(rearWindow + span, frontWindow - rearWindow - span, sill, head - sill),
    wall(frontWindow + span, 0.446 - frontWindow - span, sill, head - sill),
    ...[rearWindow, frontWindow].flatMap((x) =>
      windowCorners(x, s, false, head, sill, span),
    ),
    {
      ...box(frontWindow, y - 0.005, sill, span, 0.01, head - sill, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    box(-1.33, y - 0.034, 2.213, 1.79, 0.068, 0.04, c.greenLight),
    ...cabLining(s),
    tube(point(-1.34, y, 1.23), point(-1.34, y, 2.27), 0.022, c.black),
  ]);
}

function cabLining(s: number) {
  return panelContour(
    [
      [-1.2, 1.27],
      [-0.51, 1.27],
      [-0.41, 1.29],
      [-0.21, 1.41],
      [-0.12, 1.43],
      [0.34, 1.43],
      [0.34, 2.13],
      [-1.2, 2.13],
    ],
    s * 1.355,
    0.048,
  );
}
function cab(g = G51) {
  const drop = g === G54 ? G54.cabDrop : 0;
  const top = point(0.266 + g.cabShift, 0, 0.04);
  return [
    ...(g === G54
      ? sides.map(compoundCabSide)
      : sides.map(cabSide).map(shiftCab)),
    g3Part('cab-front', g3CabFront(c.deckZ, drop), 'engine', top),
    g3Part('cab-roof', roof(g === G54 ? -2.17 : -2.24, drop), 'engine', top),
    g === G54 ? compoundFloor() : cabFloor(g),
    whistle(g, drop),
  ];
}
function whistle(g: typeof G51, drop: number) {
  return g3Part('whistle', [
    tube(point(0.24, 0.2, 2.53), point(0.24, 0.2, 3.74 - drop), 0.03, c.brass),
    tube(
      point(0.24, 0.2, 3.52 - drop),
      point(0.24, 0.2, 3.74 - drop),
      0.06,
      c.brass,
    ),
    ...sides.map((s) =>
      tube(
        point(g.valve.x, s * 0.12, 2.65),
        point(g.valve.x, s * 0.12, g.valve.z),
        0.045,
        c.brass,
      ),
    ),
  ]);
}

function cabFloor(g = G51) {
  return g3Part('cab-floor', [
    box(g.joint, -1.31, 1.108, 0.98, 2.62, 0.082, c.red),
    box(
      g.joint,
      -1.309,
      1.19,
      0.446 + g.cabShift - g.joint,
      2.618,
      0.04,
      c.black,
    ),
    box(
      g.joint,
      -1.3,
      1.23,
      0.4 + g.cabShift - g.joint,
      2.6,
      0.014,
      CAB_FLOOR,
      'timber',
    ),
  ]);
}
function boiler(g = G51) {
  const at = (x: number) => point(x, 0, g.boilerZ);
  return g3Part('boiler', [
    tube(at(1.95), at(5.81), 0.69, c.green),
    ...[1.99, 2.95, 4.35, 5.76].flatMap((x) => ruhrBand(at, x, 0.704)),
    tube(at(5.81), at(6.79), 0.72, c.black),
    tube(at(6.77), at(6.81), 0.74, c.black),
    box(5.94, -0.58, 1.18, 0.85, 1.16, g.boilerZ - 1.57, c.black),
    box(2.84, -0.54, 1.14, 0.135, 1.08, g.boilerZ - 1.8, c.red),
    box(0.52, -0.42, 0.44, 1.43, 0.84, 0.96, c.black),
    ...firebox(
      -0.15 + g.cabShift,
      0.446 + g.cabShift,
      c.black,
      g.boilerZ + 0.07,
    ),
    ...firebox(0.446 + g.cabShift, 1.97, c.green, g.boilerZ + 0.07),
  ]);
}
function stack() {
  return g3Part(
    'chimney',
    uprightRevolve(
      g.chimney.x,
      0,
      [
        [2.78, 0.37],
        [2.91, 0.32],
        [3.02, 0.216],
        [3.22, 0.215],
        [3.25, 0.236],
        [3.28, 0.216],
        [4.07, 0.277],
        [4.08, 0.3],
        [4.13, 0.3],
        [4.13, 0.242],
        [3.99, 0.242],
      ],
      c.black,
    ),
  );
}
function dome() {
  return g3Part(
    'steam-dome',
    uprightRevolve(
      4.05,
      0,
      [
        [2.72, 0.445],
        [2.86, 0.423],
        [2.92, 0.378],
        [3.53, 0.378],
        [3.61, 0.337],
        [3.65, 0.21],
        [3.66, 0.044],
        [3.72, 0.044],
      ],
      c.green,
    ),
  );
}
function bell() {
  return g3Part(
    'bell',
    uprightRevolve(
      6.644,
      0,
      [
        [2.8, 0.063],
        [2.97, 0.063],
        [2.98, 0.146],
        [3.02, 0.135],
        [3.16, 0.092],
        [3.22, 0.045],
        [3.25, 0.026],
      ],
      c.black,
    ),
  );
}
function topFittings(g = G51) {
  return [
    ...(g === G54 ? [compoundFront()] : []),
    ...[stack(), dome(), ...(g === G54 ? [] : [bell()])].map((p) => ({
      ...p,
      origin: point(0, 0, g.boilerZ - 2.17),
    })),
    { ...sandBox(), origin: point(g.sand.x - S1.sand.x, 0, g.boilerZ - 2) },
  ];
}

function lines(s: number, g = G51) {
  const drop = 2.17 - g.boilerZ;
  const deck = g === G54 ? G54.middleDeck : 1.32;
  const p = (x: number, z: number, y = 0.72) => point(x, s * y, z - drop);
  return [
    tube(p(0.44 + g.cabShift, 2.64), p(5.8, 2.64), 0.023, c.green),
    ...[0.34, 1.97, 3.44, 4.98, 5.79].map((x) =>
      tube(p(x, 2.64, 0.39), p(x, 2.64), 0.02, c.green),
    ),
    tube(p(0.44 + g.cabShift, 2.21), p(3.55, 2.21), 0.024, c.green),
    tube(p(3.55, 2.21), p(3.76, 2.72, 0.49), 0.024, c.green),
    tube(p(3.76, 2.72, 0.49), p(3.85, 2.94, 0.298), 0.024, c.green),
    tube(p(g.sand.x, 2.965, 0.31), p(2.94, 2.5), 0.024, c.green),
    tube(p(2.94, 2.5), p(3.25, deck + drop), 0.024, c.green),
    tube(p(3.25, deck + drop), p(3.25, 0.19 + drop), 0.024, c.red),
    ...(g === G54 ? [] : lowerLines(p, drop)),
  ];
}

function lowerLines(
  p: (x: number, z: number, y: number) => ReturnType<typeof point>,
  drop: number,
) {
  return [
    tube(
      p(0.48, 1.51 + drop, 0.85),
      p(4.51, 1.51 + drop, 0.85),
      0.022,
      c.green,
    ),
    ...[0.49, 2.76, 4.51].map((x) =>
      tube(p(x, 1.32 + drop, 0.85), p(x, 1.51 + drop, 0.85), 0.021, c.green),
    ),
  ];
}
function casing(s: number) {
  const y = s * 1.08;
  return [
    box(4.76, y - 0.238, 1.32, 1.14, 0.476, 0.71, c.black),
    box(4.74, y - 0.249, 2.03, 1.18, 0.498, 0.043, c.black),
    box(5.19, s * 1.319 - 0.012, 1.34, 0.602, 0.024, 0.33, c.green),
    ...panelFrame(5.24, 5.742, s * 1.334, 1.385, 1.625),
    box(5.37, s * 1.35 - 0.032, 1.555, 0.24, 0.064, 0.04, c.black),
    tube(point(5.99, s * 0.49, 1.8), point(5.46, y, 1.75), 0.101, c.black),
  ];
}

export function goodsBody(g = G51) {
  return [
    ...cab(g),
    boiler(g),
    shiftCab(lifted(backhead(true), g)),
    ...topFittings(g),
    ...chamber.filter((p) => p !== chamberDoor).map((p) => lifted(p, g)),
    g3Part(
      'pump',
      [...pump(), box(4.865, 0.57, 1.58, 0.15, 0.43, 0.115, c.black)],
      'engine',
      point(g === G54 ? -3.68 : -3.26, 0, g === G54 ? 0.03 : 0.115),
    ),
    g3Part(
      'feed-pipes',
      sides.flatMap((s) => lines(s, g)),
    ),
    ...(g === G54 ? [] : [g3Part('cylinder-feed', sides.flatMap(casing))]),
  ];
}
