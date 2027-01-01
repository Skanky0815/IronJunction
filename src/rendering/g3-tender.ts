import { lining as panelFrame } from './prussian-tank-lining';
import { G3_COAL_BOX, G3_WATER_INLET } from '../shared/g3-geometry';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { G3, g3Part } from './g3-spec';
import { sidePrism } from './g3-shapes';
import { G3_TENDER_BOTTOM } from './g3-tender-chassis';
import { g3Ladder } from './g3-ladder';

const REAR = -6.56;
const FRONT = -2.33;
const HALF = 1.3;
const BOTTOM = G3_TENDER_BOTTOM;
const TOP = 2.48;
export const G3_DECK_Z = 2.2;
const SLOPE_FOOT = 1.6;
const LOCKER = -2.9;

export function g3Tender() {
  return [
    g3Part('tender-tank', tank(), 'tender'),
    g3Part('tender-walls', walls(), 'tender'),
    g3Part('tender-coal', [...coalHeap(), ...coalEnds()], 'tender'),
    g3Part('tender-lockers', lockers(), 'tender'),
    g3Part('water-filler', filler(), 'tender'),
    g3Part('water-lid', lid(), 'tender'),
    g3Part('tender-rear', rearEnd(), 'tender'),
    g3Part('tender-footplate', footplate(), 'tender'),
    g3Part('tender-rivets', [-1, 1].flatMap(rivets), 'tender'),
    g3Part('tender-lining', [-1, 1].flatMap(lining), 'tender'),
    g3Part('tender-handbrake', handbrake(), 'tender'),
  ];
}

function tank() {
  const inner = HALF - 0.03;
  return [
    box(
      REAR,
      -inner,
      BOTTOM,
      G3_COAL_BOX.rear - REAR,
      inner * 2,
      G3_DECK_Z - BOTTOM,
      G3.green,
    ),
    ...sidePrism(
      [
        [G3_COAL_BOX.rear, BOTTOM],
        [G3_COAL_BOX.rear, G3_DECK_Z],
        [LOCKER + 0.25, SLOPE_FOOT],
        [FRONT, SLOPE_FOOT],
        [FRONT, BOTTOM],
      ],
      -inner,
      inner,
      G3.black,
    ),
  ];
}

function walls() {
  const height = TOP - BOTTOM;
  return [
    ...[-1, 1].flatMap(sideWall),
    box(REAR - 0.02, -HALF, BOTTOM, 0.04, HALF * 2, height, G3.green),
    ...[-1, 1].map((s) =>
      box(
        FRONT - 0.04,
        s > 0 ? HALF - 0.12 : -HALF,
        BOTTOM,
        0.04,
        0.12,
        height,
        G3.green,
      ),
    ),
  ];
}

function sideWall(s: number) {
  const length = FRONT - REAR;
  return [
    box(REAR, s * HALF - 0.02, BOTTOM, length, 0.04, TOP - BOTTOM, G3.green),
    box(
      REAR - 0.02,
      s * (HALF + 0.015) - 0.03,
      TOP - 0.04,
      length + 0.04,
      0.06,
      0.05,
      G3.green,
    ),
    box(
      REAR,
      s * (HALF + 0.01) - 0.025,
      BOTTOM - 0.02,
      length,
      0.05,
      0.06,
      G3.darkRed,
    ),
  ];
}

function heapPoint(i: number, j: number) {
  const u = i / 10,
    v = j / 6,
    from = G3_COAL_BOX.rear + 0.05,
    to = LOCKER;
  return point(
    from + u * (to - from),
    -(HALF - 0.05) + v * (HALF - 0.05) * 2,
    G3_COAL_BOX.top -
      0.3 * u +
      0.2 * Math.sin(u * Math.PI) * Math.sin(v * Math.PI),
  );
}

function coalEnds() {
  const floor = (x: number) =>
      G3_DECK_Z -
      ((G3_DECK_Z - SLOPE_FOOT) * (G3_COAL_BOX.rear - x)) /
        (G3_COAL_BOX.rear - LOCKER - 0.25),
    edge = (i: number) => Array.from({ length: 7 }, (_, j) => heapPoint(i, j));
  return [0, 10].flatMap((i) => {
    const top = edge(i),
      z = floor(top[0].x),
      bottom = top.map((p) => ({ ...p, z }));
    return top.slice(1).map((p, j) => {
      const face = [top[j], p, bottom[j + 1], bottom[j]];
      return surface(i === 0 ? face : face.reverse(), 0x30352b, 'coal');
    });
  });
}

function coalHeap() {
  return Array.from({ length: 10 }, (_, i) =>
    Array.from({ length: 6 }, (_, j) => {
      const a = heapPoint(i, j),
        b = heapPoint(i + 1, j),
        c = heapPoint(i + 1, j + 1),
        d = heapPoint(i, j + 1);
      return [
        surface([a, b, c], 0x30352b, 'coal'),
        surface([a, c, d], 0x30352b, 'coal'),
      ];
    }).flat(),
  ).flat();
}

function lockers() {
  return [-1, 1].flatMap((s) => {
    const y = s > 0 ? 0.48 : -(HALF - 0.02);
    return [
      box(
        LOCKER,
        y,
        SLOPE_FOOT,
        FRONT - LOCKER,
        HALF - 0.5,
        2.28 - SLOPE_FOOT,
        G3.green,
      ),
      box(
        LOCKER - 0.02,
        y - 0.01,
        2.28,
        FRONT - LOCKER + 0.03,
        HALF - 0.48,
        0.03,
        G3.green,
      ),
      box(FRONT - 0.01, s * 0.9 - 0.2, 1.75, 0.02, 0.4, 0.42, G3.greenLight),
    ];
  });
}

function filler() {
  const x = G3_WATER_INLET.x;
  return [box(x - 0.22, -0.25, G3_DECK_Z, 0.44, 0.5, 0.22, G3.green)];
}

function lid() {
  const x = G3_WATER_INLET.x,
    z = G3_DECK_Z + 0.22;
  return [
    box(x - 0.24, -0.27, z, 0.48, 0.54, 0.035, G3.green),
    tube(
      point(x - 0.24, -0.2, z + 0.02),
      point(x - 0.24, 0.2, z + 0.02),
      0.022,
      G3.black,
    ),
    tube(
      point(x + 0.16, 0, z + 0.05),
      point(x + 0.22, 0, z + 0.05),
      0.015,
      G3.brass,
    ),
  ];
}

function rearEnd() {
  const from = G3.rear + 0.08;
  return [
    box(from, -0.78, BOTTOM, REAR - from - 0.02, 1.56, 0.55, G3.green),
    box(
      from - 0.02,
      -0.8,
      BOTTOM + 0.55,
      REAR - from + 0.02,
      1.6,
      0.03,
      G3.green,
    ),
    box(from, -1.35, BOTTOM - 0.02, REAR - from, 2.7, 0.04, G3.black),
    ...[-1, 1].flatMap(rearSteps),
  ];
}

function rearSteps(s: number) {
  const x = REAR - 0.025,
    y = s * 1.22;
  return [
    ...[1.49, 1.87, 2.25].map((h) =>
      box(x - 0.15, s * 1.055 - 0.096, h, 0.154, 0.192, 0.032, G3.black),
    ),
    tube(
      point(x - 0.07, y, 1.29),
      point(x - 0.07, y, TOP - 0.03),
      0.02,
      G3.black,
    ),
    ...[1.3, TOP - 0.05].map((h) =>
      tube(point(x - 0.07, y, h), point(x + 0.012, y, h), 0.019, G3.black),
    ),
    ...[1.3, 1.61].map((h) =>
      box(
        G3.rear + 0.06,
        s * 0.64 - 0.045,
        h,
        0.028,
        0.09,
        0.04,
        G3.greenLight,
      ),
    ),
  ];
}
function footplate() {
  const from = FRONT,
    length = G3.tenderFront - 0.08 - from;
  return [
    {
      ...box(
        from,
        -(HALF - 0.04),
        BOTTOM - 0.12,
        length,
        (HALF - 0.04) * 2,
        G3.deckZ - BOTTOM + 0.12,
        G3.red,
      ),
      faceStyles: { zMax: { color: G3.black } },
    },
    ...[-1, 1].flatMap((s) => [
      ...g3Ladder(G3.tenderFront - 0.6, s, 0.5, [0.48, 0.84], G3.deckZ),
      ...grabRail(FRONT - 0.06, s),
    ]),
  ];
}

function lining(s: number) {
  return panelFrame(
    REAR + 0.16,
    FRONT - 0.16,
    s * (HALF + 0.027),
    BOTTOM + 0.14,
    TOP - 0.16,
  );
}
function grabRail(x: number, s: number) {
  const y = s * (HALF + 0.07),
    wall = s * HALF;
  return [
    tube(point(x, y, 1.3), point(x, y, TOP - 0.1), 0.018, G3.brass),
    ...[1.3, TOP - 0.1].map((z) =>
      tube(point(x, wall, z), point(x, y, z), 0.014, G3.brass),
    ),
  ];
}

function rivets(s: number) {
  const y = s * (HALF + 0.021);
  return [REAR + 0.08, -5.2, -3.9, FRONT - 0.08].flatMap((x) =>
    Array.from({ length: 10 }, (_, i) =>
      tube(
        point(x, y, BOTTOM + 0.12 + i * 0.115),
        point(x, y + s * 0.016, BOTTOM + 0.12 + i * 0.115),
        0.011,
        G3.greenLight,
      ),
    ),
  );
}

function handbrake() {
  const x = FRONT + 0.25,
    y = -0.9;
  return [
    tube(point(x, y, G3.deckZ), point(x, y, 2.15), 0.035, G3.black),
    tube(point(x, y, 2.15), point(x + 0.18, y, 2.15), 0.02, G3.black),
    tube(point(x + 0.18, y, 2.15), point(x + 0.18, y, 2.28), 0.025, G3.black),
  ];
}
