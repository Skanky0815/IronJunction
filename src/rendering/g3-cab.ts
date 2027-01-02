import { panelFrame as rectangle } from './prussian-panel';
import { lining as panelFrame } from './prussian-tank-lining';
import { CAB_FLOOR, paintedInside } from './cab-interior';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { point, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { G3, G3_CAB_HALF, G3_EAVE, g3Part, g3RoofHeight } from './g3-spec';
import { g3CabFront } from './g3-cab-front';

const WINDOWS = [
  [G3.cabRear + 0.12, G3.cabRear + 0.64],
  [G3.cabFront - 0.5, G3.cabFront - 0.16],
];
const glazing = { sill: 2.5, head: 3.18 };
type Glazing = typeof glazing & { drop?: number; rounded?: boolean };

export function g3Cab(
  windows = WINDOWS,
  roofRear = G3.roofRear,
  glass: Glazing = glazing,
) {
  return [
    ...[-1, 1].map((s) => g3Part(`cab-side:${s}`, side(s, windows, glass))),
    g3Part('cab-front', g3CabFront(G3.deckZ, glass.drop)),
    g3Part('cab-roof', roof(roofRear, glass.drop)),
    g3Part('cab-roof-vent', lantern(glass.drop)),
    g3Part('cab-floor', floor()),
    g3Part('whistle', whistle(glass.drop)),
  ];
}

function whistle(drop = 0) {
  return [
    tube(
      point(G3.cabFront + 0.12, 0.2, drop ? 2.5 : 3.0),
      point(G3.cabFront + 0.12, 0.2, 3.52 - drop),
      0.03,
      G3.brass,
    ),
    tube(
      point(G3.cabFront + 0.12, 0.2, 3.52 - drop),
      point(G3.cabFront + 0.12, 0.2, 3.7 - drop),
      0.06,
      G3.brass,
    ),
  ];
}

function floor() {
  const from = G3.joint,
    length = G3.cabFront - from;
  return [
    ...[-1, 1].map((s) =>
      box(
        from,
        s * (G3_CAB_HALF - 0.02) - 0.02,
        G3.deckZ - 0.03,
        length,
        0.04,
        0.035,
        G3.red,
      ),
    ),
    box(
      from,
      -G3_CAB_HALF + 0.04,
      G3.deckZ - 0.03,
      length,
      G3_CAB_HALF * 2 - 0.08,
      0.04,
      CAB_FLOOR,
      'platformWood',
    ),
  ];
}

function cabPanel(s: number, { sill, rounded }: Glazing) {
  const border = rounded ? rectangle : panelFrame;
  return border(
    G3.cabRear + 0.105,
    G3.cabFront - 0.105,
    s * (G3_CAB_HALF + 0.025),
    G3.deckZ + 0.11,
    sill - 0.11,
  );
}
function side(s: number, windows: number[][], glass: Glazing) {
  const { sill, head, drop = 0 } = glass;
  const [[a, b], [c, d]] = windows;
  const wall = (x0: number, x1: number, z0: number, z1: number) =>
    paintedInside(
      [box(x0, s * G3_CAB_HALF - 0.02, z0, x1 - x0, 0.04, z1 - z0, G3.green)],
      s > 0 ? 'yMin' : 'yMax',
    )[0];
  return [
    ...cabPanel(s, glass),
    wall(G3.cabRear, G3.cabFront, G3.deckZ, sill),
    wall(G3.cabRear, G3.cabFront, head, G3_EAVE - drop),
    wall(G3.cabRear, a, sill, head),
    wall(b, c, sill, head),
    wall(d, G3.cabFront, sill, head),
    ...windows.flatMap(([e, f]) => [
      pane(s, e, f, glass),
      ...(glass.rounded ? curvedFrame(s, e, f, glass) : frame(s, e, f, glass)),
    ]),
    box(
      G3.cabRear - 0.02,
      s * G3_CAB_HALF - 0.03,
      G3.deckZ,
      0.04,
      0.06,
      G3_EAVE - drop - G3.deckZ,
      G3.green,
    ),
  ];
}

function windowArc(s: number, e: number, f: number, { sill, head }: Glazing) {
  const y = s * (G3_CAB_HALF + 0.023);
  const corners = [
    [f, head],
    [e, head],
    [e, sill],
    [f, sill],
  ];
  const arc = (i: number, j: number, r: number) => {
    const [x, z] = corners[i % 4];
    const a = ((i + j / 3) * Math.PI) / 2;
    return point(
      x + (x === e ? 0.075 : -0.075) + r * Math.cos(a),
      y,
      z + (z === sill ? 0.075 : -0.075) + r * Math.sin(a),
    );
  };
  return { y, corners, arc };
}

function curvedFrame(s: number, e: number, f: number, glass: Glazing) {
  const { y, corners, arc } = windowArc(s, e, f, glass);
  const face = (ps: Vec3[], color: number) =>
    surface(s > 0 ? ps.reverse() : ps, color);
  return corners.flatMap(([x, z], i) => {
    const edge = (j: number, r: number) =>
      j === 4 ? arc(i + 1, 0, r) : arc(i, j, r);
    return [
      ...[0, 1, 2].map((j) =>
        face([point(x, y, z), edge(j + 1, 0.075), edge(j, 0.075)], G3.green),
      ),
      ...[0, 1, 2, 3].map((j) =>
        face(
          [
            edge(j, 0.075),
            edge(j + 1, 0.075),
            edge(j + 1, 0.05),
            edge(j, 0.05),
          ],
          G3.greenLight,
        ),
      ),
    ];
  });
}

function pane(s: number, e: number, f: number, { sill, head }: Glazing) {
  const y = s * G3_CAB_HALF - 0.005;
  return {
    ...box(e, y, sill, f - e, 0.01, head - sill, G3.glass),
    alpha: CAB_GLASS_ALPHA,
  };
}

function frame(s: number, e: number, f: number, { sill, head }: Glazing) {
  const y = s * (G3_CAB_HALF + 0.026) - 0.006;
  return [
    ...[e - 0.03, f - 0.01].map((x) =>
      box(x, y, sill - 0.03, 0.04, 0.012, head - sill + 0.06, G3.greenLight),
    ),
    ...[sill - 0.03, head - 0.01].map((z) =>
      box(e - 0.03, y, z, f - e + 0.06, 0.012, 0.04, G3.greenLight),
    ),
  ];
}

export function roof(rear = G3.roofRear, drop = 0) {
  const steps = 10,
    half = G3_CAB_HALF + 0.06,
    front = G3.cabFront + 0.06;
  return Array.from({ length: steps }, (_, i) => {
    const a = -half + (i * 2 * half) / steps,
      b = a + (2 * half) / steps;
    const p = (x: number, y: number): Vec3 =>
      point(
        x,
        y,
        g3RoofHeight(Math.min(Math.abs(y), G3_CAB_HALF) * Math.sign(y)) - drop,
      );
    const quad = [p(rear, a), p(front, a), p(front, b), p(rear, b)];
    return [
      surface(quad, G3.roof),
      surface(
        [...quad].reverse().map((q) => ({ ...q, z: q.z - 0.02 })),
        G3.roof,
      ),
    ];
  }).flat();
}

function lantern(drop = 0) {
  const from = G3.cabFront - 0.95;
  return [
    box(from, -0.32, g3RoofHeight(0) - drop - 0.04, 0.9, 0.64, 0.16, G3.black),
    box(
      from - 0.04,
      -0.37,
      g3RoofHeight(0) - drop + 0.12,
      0.98,
      0.74,
      0.04,
      G3.black,
    ),
  ];
}
