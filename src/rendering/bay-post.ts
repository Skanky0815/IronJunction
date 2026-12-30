import { bayPost } from '../shared/bay-local-spec';
import { postAnchors, localParcels } from './bay-post-fittings';
import { wagonEndStep } from './goods-wagon-steps';
import { localParts } from './bay-local';
import { bayGreen as green } from './bay-express';
import { black, outline, white } from './bay-express-lining';
import { placeAssembly, point as p, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { sideWallWithOpening, glazed, WAGON_GLASS } from './wagon-glass';
import { wagonLegends } from './goods-wagon-lettering';
import { wallSpec } from './lettering/lettering';
import type { Container } from './scene';

const {
  frame,
  part,
  entryGate,
  platform,
  platformBrake,
  cap,
  roofPaint,
  roofZ,
} = localParts;
const beam = bayPost.beam,
  h = bayPost.deck,
  sides = [-1, 1],
  timber = 0xc17b39,
  iron = 0x343632;
const pane = (x: number, r: number) => ({
  from: x - r,
  to: x + r,
  bottom: 2.116,
  top: 2.966,
});
function windowBars(s: number, x: number, y: number, r: number, slide = false) {
  const bar = (a: number, z: number, w: number, t: number, c = timber) =>
    box(x + a, s * y - 0.018, z, w, 0.036, t, c);
  const count = slide ? 6 : Math.round(16 * r);
  return [
    glazed(box(x - r, s * y - 0.005, 2.116, 2 * r, 0.01, 0.85, WAGON_GLASS)),
    ...sides.map((i) => bar(i * (r - 0.024) - 0.024, 2.116, 0.048, 0.85)),
    ...[2.116, 2.918].map((z) => bar(-r, z, 2 * r, 0.048)),
    ...(x < 0 ? [bar(-r, 2.49, 2 * r, 0.086)] : []),
    ...Array.from({ length: count }, (_, i) => {
      const t = (i + 1) / (count + 1);
      return slide
        ? bar(-r + 0.045, 2.151 + t * 0.752, 2 * r - 0.09, 0.015, 0x95948c)
        : bar(-r + 0.04 + t * (2 * r - 0.08), 2.16, 0.014, 0.76, 0xb6b1a3);
    }),
    ...outline(
      s * (y + 0.027),
      x - r - 0.035,
      x + r + 0.035,
      2.105,
      3.012,
      0.094,
      true,
    ),
  ];
}
function field(
  s: number,
  a: number,
  b: number,
  x: number,
  r: number,
  y: number,
) {
  const line = (left: number, right: number, z: number) =>
    box(left, s * y - 0.004, z, right - left, 0.008, 0.018, white);
  return [
    ...outline(s * y, a, b, 1.197, 2.043, 0.032),
    line(a, x - r - 0.02, 2.103),
    line(x + r + 0.02, b, 2.103),
    ...[a, b - 0.018].map((u) =>
      box(u, s * y - 0.004, 2.103, 0.018, 0.008, 1.04, white),
    ),
  ];
}
function boards(s: number) {
  const y = s * 1.41;
  return sideWallWithOpening(
    {
      at: y - 0.04,
      depth: 0.08,
      from: -beam,
      to: h,
      bottom: 1.15,
      top: 3.18,
      color: green,
      material: 'coachPaint',
    },
    [
      pane(-2.77, 0.27),
      { from: -0.56, to: 0.94, bottom: 1.15, top: 3.12 },
      pane(2.15, 0.45),
    ],
  );
}
function side(s: number) {
  return part('post:wall:' + s, [
    ...boards(s),
    box(-0.56, s * 1.418 - 0.057, 1.144, 1.5, 0.114, 0.064, iron),
    box(-beam, s * 1.41 - 0.041, 3.178, 7.215, 0.082, 0.045, green),

    ...windowBars(s, -2.77, 1.455, 0.27),
    ...windowBars(s, 2.15, 1.455, 0.45),
    ...field(s, -3.96, -0.57, -2.77, 0.27, 1.456),
    ...field(s, 0.96, 3.165, 2.15, 0.45, 1.456),
    ...[-beam, h - 0.06].map((x) =>
      box(x, s * 1.45 - 0.022, 1.13, 0.06, 0.044, 2.06, black),
    ),
    box(-2.43, s * 1.529 - 0.069, 3.107, 3.49, 0.138, 0.059, iron),
    box(-2.43, s * 1.54 - 0.09, 3.151, 3.49, 0.18, 0.036, roofPaint),
    box(-2.39, s * 1.51 - 0.048, 1.138, 3.43, 0.096, 0.048, black),
    ...mailSlot(s),
    ...ladder(s),
  ]);
}
function mailSlot(s: number) {
  const plate = (
    x: number,
    z: number,
    w: number,
    t: number,
    c: number,
    y: number,
  ) => box(x, s * y - 0.006, z, w, 0.012, t, c);
  return [
    plate(1.11, 1.72, 0.312, 0.13, 0xeac577, 1.465),
    plate(1.14, 1.75, 0.252, 0.07, black, 1.478),
    plate(1.16, 1.54, 0.21, 0.121, white, 1.466),
    ...sides.map((i) =>
      tube(
        p(1.265 + i * 0.1, s * 1.475, 1.65),
        p(1.265, s * 1.475, 1.58),
        0.006,
        0xa55542,
      ),
    ),
  ];
}
function ladder(s: number) {
  return [
    ...[0.58, 0.93].map((x) =>
      tube(p(x, s * 1.403, 1.15), p(x, s * 1.59, 0.55), 0.022, black),
    ),
    ...[0, 1].map((i) =>
      box(
        0.56,
        s * (1.5 + i * 0.094) - 0.09,
        0.838 - i * 0.29,
        0.39,
        0.18,
        0.046,
        black,
      ),
    ),
  ];
}
function slidingDoor(s: number) {
  return part('load:' + s, [
    ...sideWallWithOpening(
      {
        at: s * 1.504 - 0.042,
        depth: 0.084,
        from: -0.636,
        to: 1.016,
        bottom: 1.19,
        top: 3.109,
        color: green,
        material: 'coachPaint',
      },
      pane(0.19, 0.27),
    ),
    ...field(s, -0.58, 0.96, 0.19, 0.27, 1.552),
    ...windowBars(s, 0.19, 1.551, 0.27, true),
    ...[-0.636, 0.96].map((x) =>
      box(x, s * 1.56 - 0.024, 1.18, 0.056, 0.048, 1.93, iron),
    ),
    tube(p(0.89, s * 1.596, 1.36), p(0.89, s * 1.596, 1.71), 0.022, black),
    ...[1.36, 1.71].map((z) =>
      box(0.86, s * 1.57 - 0.044, z, 0.073, 0.088, 0.048, black),
    ),
  ]);
}
function endWall(x: number, e: number, y = e === 1 ? 0.36 : 0.28) {
  const edge = (a: number, z: number, w: number, t: number) =>
    box(x + e * 0.047 - 0.005, a, z, 0.01, w, t, white);
  return part('post:end:' + e, [
    ...sides.flatMap((s) => [
      box(x - 0.04, s > 0 ? y : -1.375, 1.165, 0.08, 1.375 - y, 2.035, green),
      edge(s * y - 0.009, 1.19, 0.018, 2.02),
      edge(s > 0 ? y : -1.37, 1.19, 1.37 - y, 0.017),
      edge(s * 1.37, 1.19, 0.018, 2.02),
    ]),
    box(x - 0.04, -y, 3.045, 0.08, y * 2, 0.155, green),
    tube(p(x, 0, 3.297), p(x + 0.087 * e, 0, 3.297), 0.122, iron),
    tube(p(x + 0.086 * e, 0, 3.297), p(x + 0.102 * e, 0, 3.297), 0.097, white),
    ...sides.map((s) =>
      tube(
        p(x + e * 0.068, s * 1.254, 1.202),
        p(x + e * 0.068, s * 1.254, 2.32),
        0.021,
        iron,
      ),
    ),
  ]);
}
function passage(e: number, x: number, w = e === 1 ? 0.36 : 0.28) {
  return part(
    'door:' + e,
    [
      box(-0.027, -w, 1.201, 0.054, w * 2, 0.91, green),
      box(-0.027, -w, 2.934, 0.054, w * 2, 0.115, green),
      ...sides.map((i) =>
        box(-0.027, i * (w - 0.027) - 0.027, 2.11, 0.054, 0.054, 0.826, green),
      ),
      glazed(
        box(-0.008, -w + 0.05, 2.11, 0.016, 2 * w - 0.1, 0.824, WAGON_GLASS),
      ),
      ...[2.12, 2.33, 2.54, 2.75, 2.92].map((z) =>
        box(-0.02, -w + 0.05, z, 0.04, 2 * w - 0.1, 0.02, timber),
      ),
      tube(
        p(e * 0.049, w - 0.068, 1.95),
        p(e * 0.049, w - 0.068, 2.14),
        0.018,
        iron,
      ),
    ],
    p(x + e * 0.074),
  );
}
function roof(l = beam + 0.089, lamps?: number[]) {
  const at = (x: number, y: number) => p(x, y, roofZ(y));
  const strips = Array.from({ length: 16 }, (_, i) => {
    const a = (i - 8) * 0.19,
      b = a + 0.19;
    return [
      surface([at(-l, a), at(l, a), at(l, b), at(-l, b)], roofPaint),
      ...sides.map((e) =>
        surface(
          [
            at(e * l, a),
            at(e * l, b),
            p(e * l, b, roofZ(b) - 0.065),
            p(e * l, a, roofZ(a) - 0.065),
          ],
          roofPaint,
        ),
      ),
    ];
  });
  return part('post:roof', [...fittings(l, lamps), ...strips.flat()]);
}
function fittings(l: number, lamps?: number[]) {
  return [
    ...sides.map((s) =>
      box(-l, s * 1.505 - 0.021, 3.115, 2 * l, 0.042, 0.087, roofPaint),
    ),
    ...(lamps ? lamps.flatMap((x) => cap(x, true)) : postVents()),
  ];
}
function postVents() {
  return [
    ...[-1.28, 1.19, 2.72].flatMap((x) => cap(x, false)),
    ...cap(0.19, true),
    ...[-3.27, 3.4].flatMap((x) => [
      tube(p(x, 0, 3.54), p(x, 0, 3.78), 0.037, iron),
      tube(p(x, 0, 3.77), p(x, 0, 3.8), 0.062, black),
    ]),
  ];
}
function furnishings() {
  const wood = 0x93633b;
  return part('post:inside', [
    ...sides.flatMap((s) => [
      box(0.944, s > 0 ? 0.36 : -1.37, 1.213, 0.05, 1.01, 1.94, wood),
      box(2.66, s > 0 ? 0.46 : -1.36, 1.92, 0.47, 0.9, 0.064, wood),
      box(2.99, s > 0 ? 0.46 : -1.36, 1.21, 0.07, 0.9, 0.72, wood),
    ]),
    box(1.01, 0.44, 1.22, 0.45, 0.9, 0.67, wood),
    ...[1.91, 2.18, 2.45].map((z) =>
      box(1.01, 0.44, z, 0.39, 0.9, 0.034, wood),
    ),
    ...[0.44, 0.74, 1.04, 1.34].map((y) =>
      box(1.01, y, 1.91, 0.39, 0.024, 0.57, wood),
    ),
    box(1.03, -1.31, 1.24, 0.39, 0.84, 0.42, 0x704232),
  ]);
}
function pediment(x: number) {
  const points = Array.from({ length: 17 }, (_, i) =>
    p(x, (i - 8) * 0.18, roofZ((i - 8) * 0.18)),
  );
  return surface([...points, p(x, 1.44, 3.145), p(x, -1.44, 3.145)], green);
}
export function placedPost(yaw: number, inside: boolean, loaded = false) {
  const parts: Part[] = [
    root(yaw),
    ...frame(bayPost.length / 2 - 0.65, 0),
    part(
      'shunting-step',
      wagonEndStep(-1, -1, { x: 0, y: 1.254 }, iron, black),
      p(-beam),
    ),
    ...platform(1, h, beam),
    platformBrake(beam),
    ...sides.flatMap((s) => [
      entryGate(1, s, h, beam),
      side(s),
      slidingDoor(s),
    ]),
    endWall(h - 0.04, 1),
    endWall(-beam + 0.04, -1),
    passage(1, h - 0.04),
    passage(-1, -beam + 0.04),
    part('gables', [pediment(h), pediment(-beam)]),
    ...interior(),
    ...(loaded ? localParcels() : []),
    ...(inside ? [] : [roof()]),
  ];
  return placeAssembly({ id: 'pwpostl', parts }, {});
}
function root(yaw: number): Part {
  return {
    id: 'local',
    origin: p(),
    yaw,
    shapes: [],
    anchors: postAnchors(),
  };
}
export function postLabels(
  car: Container,
  angle: number,
  flat: boolean,
  s: number,
  number = '21 128',
  x = -1.63,
) {
  const labels = wagonLegends(
    car,
    angle,
    flat,
    {
      mark: 'bayern',
      x,
      y: 1.47,
      z: 2.768,
      height: 0.36,
    },
    1,
    0,
    [s],
  );
  labels.add(
    { text: number, fill: 0xf2d790, anchor: [0.5, 0.5] },
    wallSpec(p(x, s * 1.475, 2.423), angle, s, 0.145 / 32),
  );
  labels.mount();
}

function partition() {
  return part(
    'partition',
    [
      box(0, 0, 0, 0.042, 0.72, 1.91, 0x93633b),
      box(-0.02, 0.58, 0.84, 0.025, 0.025, 0.19, 0xeac577),
    ],
    p(0.899, -0.36, bayPost.floor),
  );
}

export const vanParts = { pane, windowBars, roof, endWall, passage, pediment };

function interior() {
  return [
    part('post:floor', [
      box(-beam, -1.37, 1.153, 7.215, 2.74, 0.061, 0x93633b, 'timber'),
    ]),
    part(
      'post:benches',
      [-3.3, -1.71].map((x) => box(x, 0.92, 1.21, 0.98, 0.44, 0.44, 0x93633b)),
    ),
    furnishings(),
    partition(),
  ];
}
