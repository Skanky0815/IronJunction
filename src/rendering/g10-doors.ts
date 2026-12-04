import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { wagonPart } from './goods-wagon-primitives';

export function g10Doors(open: boolean) {
  return [-1, 1].flatMap((side) => [
    wagonPart(`door:${side}`, panel(side), point(open ? 1.87 : 0)),
    wagonPart(`door-rail:${side}`, [
      box(-1.03, side * 1.48 - 0.025, 3.19, 3.93, 0.05, 0.06, 0x464a3b),
      box(-1.03, side * 1.46 - 0.035, 1.2, 3.93, 0.07, 0.055, 0x4b503d),
    ]),
    wagonPart(`door-step:${side}`, [
      box(-0.47, side * 1.56 - 0.13, 0.9, 0.94, 0.26, 0.045, 0x4b5040),
      ...[-0.34, 0.34].map((x) =>
        tube(
          point(x, side * 1.42, 1.19),
          point(x, side * 1.58, 0.91),
          0.022,
          0x3c4436,
        ),
      ),
    ]),
  ]);
}
function panel(side: number) {
  const y = side * 1.48;
  return [
    box(-0.91, y - 0.025, 1.3, 1.82, 0.05, 1.88, 0x694331, 'wagonWood'),
    ...doorBoards(y),
    ...[-0.88, 0.88].map((x) =>
      box(
        x - 0.026,
        y + side * 0.055 - 0.018,
        1.27,
        0.052,
        0.036,
        1.94,
        0x4a4b3b,
      ),
    ),
    ...[1.3, 2.95].map((z) =>
      box(-0.91, y + side * 0.055 - 0.018, z, 1.82, 0.036, 0.055, 0x464a38),
    ),
    ...[-0.75, 0.75].map((x) =>
      box(x - 0.05, y - 0.025, 3.12, 0.1, 0.05, 0.13, 0x3f4838),
    ),
    ...doorHandles(y, side),
  ];
}
function doorHandles(y: number, side: number) {
  return [
    tube(
      point(-0.46, y + side * 0.085, 1.95),
      point(-0.18, y + side * 0.085, 1.95),
      0.018,
      0x4b523f,
    ),
    tube(
      point(0.04, y + side * 0.09, 1.45),
      point(0.04, y + side * 0.09, 2.05),
      0.018,
      0x51583f,
    ),
  ];
}
export function g10Crates() {
  return [
    wagonPart(
      'cargo:crates',
      [
        crate(-0.75, 0.55, 0.85, 0.7, 0.7),
        crate(0.2, 0.6, 0.7, 0.65, 0.55),
        crate(-0.75, -1.25, 0.85, 0.7, 0.7),
        crate(0.2, -1.25, 0.7, 0.65, 0.55),
      ].flat(),
    ),
  ];
}
function crate(
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  z = 1.32,
) {
  return [
    box(x, y, z, w, d, h, 0xa38a58, 'timber'),
    ...[0, w - 0.07].map((dx) =>
      box(x + dx, y - 0.02, z, 0.07, d + 0.04, h + 0.025, 0xc3a777, 'timber'),
    ),
    ...[z + 0.03, z + h - 0.09].map((height) =>
      box(x, y - 0.035, height, w, d + 0.07, 0.065, 0xc3a777, 'timber'),
    ),
  ];
}

function doorBoards(y: number) {
  return Array.from({ length: 11 }, (_, i) =>
    box(
      -0.91,
      y - 0.04,
      1.33 + i * 0.164,
      1.82,
      0.08,
      0.153,
      0x925745,
      'wagonWood',
    ),
  );
}
