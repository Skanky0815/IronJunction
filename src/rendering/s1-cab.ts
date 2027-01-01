import { panelContour, panelFrame } from './prussian-panel';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { G3 as c, g3Part } from './g3-spec';

export const cabDrop = 0.16;
const sill = 2.35 - cabDrop,
  head = 3.08 - cabDrop,
  width = 0.36;
const corners = [
  [-1, -1],
  [1, -1],
  [1, 1],
  [-1, 1],
];
export function windowCorners(
  x: number,
  s: number,
  openRear = false,
  high = head,
  low = sill,
  span = width,
) {
  const y = s * 1.35;
  return corners
    .map(([dx, dz], i) => {
      const arc = Array.from({ length: 5 }, (_, k) => {
        const a = Math.PI + ((i + k / 4) * Math.PI) / 2;
        return point(
          x + span / 2 + dx * (span / 2 - 0.085) + 0.085 * Math.cos(a),
          y,
          (low + high) / 2 +
            dz * ((high - low) / 2 - 0.085) +
            0.085 * Math.sin(a),
        );
      });
      const corner = point(x + (dx > 0 ? span : 0), y, dz > 0 ? high : low);
      if (s < 0) arc.reverse();
      return surface([corner, ...arc], c.green);
    })
    .filter((_, i) => !openRear || corners[i][0] > 0);
}

function frontGlass(s: number) {
  const z = 2.77 - cabDrop;
  return [
    {
      ...box(-0.09, s * 1.33 - 0.005, sill, width, 0.01, head - sill, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    tube(point(-0.09, s * 1.361, z), point(0.27, s * 1.361, z), 0.014, c.green),
  ];
}

function side(s: number, passenger: boolean) {
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, s * 1.33 - 0.02, z, w, 0.04, h, c.green);
  return g3Part('cab-side:' + s, [
    ...panelFrame(-0.93, 0.336, s * 1.355, 1.33, sill - 0.1),
    wall(-1.04, 1.486, 1.23, sill - 1.23),
    wall(-1.04, 1.486, head, 3.49 - cabDrop - head),
    ...(passenger ? [] : [wall(-1.04, 0.24, sill, head - sill)]),
    wall(-0.44, 0.35, sill, head - sill),
    wall(0.27, 0.176, sill, head - sill),
    ...windowCorners(-0.8, s, passenger),
    ...windowCorners(-0.09, s),
    ...frontGlass(s),
    ...[-1.01, 0.41].flatMap((x) =>
      Array.from({ length: 6 }, (_, i) =>
        tube(
          point(x, s * 1.35, 1.32 + i * 0.13),
          point(x, s * 1.363, 1.32 + i * 0.13),
          0.015,
          c.greenLight,
        ),
      ),
    ),
  ]);
}

export const ruhrPanelX = (-1.04 + 0.446) / 2;
export function ruhrPanel(s: number) {
  const x = ruhrPanelX,
    w = 0.65,
    a = 1.32,
    b = 2.035,
    d = 0.075;
  return panelContour(
    [
      [x - w + d, a],
      [x + w - d, a],
      [x + w, a + d],
      [x + w, b - d],
      [x + w - d, b],
      [x - w + d, b],
      [x - w, b - d],
      [x - w, a + d],
    ],
    s * 1.355,
    0.048,
  );
}

function marschSide(s: number) {
  const high = 3.07,
    low = 2.32;
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, s * 1.33 - 0.02, z, w, 0.04, h, c.green);
  return g3Part('cab-side:' + s, [
    ...ruhrPanel(s),
    wall(-1.04, 1.486, 1.23, low - 1.23),
    wall(-1.04, 1.486, high, 3.49 - cabDrop - high),
    wall(-1.04, 0.08, low, high - low),
    wall(-0.6, 0.48, low, high - low),
    wall(0.24, 0.206, low, high - low),
    ...[-0.96, -0.12].flatMap((x) =>
      windowCorners(x, s, false, high, low, 0.36),
    ),
    {
      ...box(-0.12, s * 1.33 - 0.005, low, 0.36, 0.01, high - low, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    box(-1.06, s * 1.35 - 0.02, 2.18, 1.52, 0.04, 0.04, c.greenLight),
    tube(
      point(-1.075, s * 1.35, 1.2),
      point(-1.075, s * 1.35, 3.32),
      0.027,
      c.green,
    ),
  ]);
}

function ruhrSide(s: number) {
  const high = 3.08,
    low = 2.27;
  const wall = (x: number, w: number, z: number, h: number) =>
    box(x, s * 1.33 - 0.02, z, w, 0.04, h, c.green);
  return g3Part('cab-side:' + s, [
    ...ruhrPanel(s),
    wall(-1.04, 1.486, 1.23, low - 1.23),
    wall(-0.53, 0.41, low, high - low),
    wall(0.26, 0.186, low, high - low),
    wall(-0.53, 0.976, high, 3.49 - cabDrop - high),
    wall(-1.04, 0.51, high + 0.04, 3.45 - cabDrop - high),
    ...windowCorners(-1.04, s, true, high + 0.04, low, 0.51),
    ...windowCorners(-0.12, s, false, high, low, 0.38),
    {
      ...box(-0.12, s * 1.33 - 0.005, low, 0.38, 0.01, high - low, c.glass),
      alpha: CAB_GLASS_ALPHA,
    },
    box(-1.04, s * 1.35 - 0.02, 2.12, 1.486, 0.04, 0.035, c.greenLight),
  ]);
}

export function cabSides(passenger = false, ruhr = false, marsch = false) {
  return [
    ...[-1, 1].map((s) =>
      marsch ? marschSide(s) : ruhr ? ruhrSide(s) : side(s, passenger),
    ),
    g3Part('whistle', [
      tube(
        point(0.56, 0.2, 2.6),
        point(0.56, 0.2, 3.74 - cabDrop),
        0.03,
        c.brass,
      ),
      tube(
        point(0.56, 0.2, 3.52 - cabDrop),
        point(0.56, 0.2, 3.74 - cabDrop),
        0.06,
        c.brass,
      ),
    ]),
  ];
}
