import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';

const PANELS = [
  [
    [-1.85, 1.0],
    [1.85, 1.0],
    [1.85, 1.18],
    [-1.85, 1.18],
  ],
  [
    [-1.54, 0.32],
    [1.54, 0.32],
    [1.6, 0.54],
    [-1.6, 0.54],
  ],
  [
    [-1.85, 1.1],
    [-1.43, 0.32],
    [-0.9, 0.54],
    [-0.9, 1.1],
  ],
  [
    [1.85, 1.1],
    [1.43, 0.32],
    [0.9, 0.54],
    [0.9, 1.1],
  ],
  [
    [-0.45, 0.54],
    [0.45, 0.54],
    [0.45, 0.84],
    [-0.45, 0.84],
  ],
  [
    [-0.45, 0.84],
    [-0.33, 0.84],
    [-0.33, 1.0],
    [-0.45, 1.0],
  ],
  [
    [0.33, 0.84],
    [0.45, 0.84],
    [0.45, 1.0],
    [0.33, 1.0],
  ],
];
export function ccBogiePlates(side: number) {
  return [
    ...PANELS.flatMap((outline) => plate(outline, side)),
    ...[-0.33, -0.13, 0.07, 0.27].flatMap((x) =>
      strip(x, 0.84, 0.08, 0.16, side),
    ),

    ...rivets(side),
  ];
}
function strip(
  x: number,
  z: number,
  width: number,
  height: number,
  side: number,
) {
  return plate(
    [
      [x, z],
      [x + width, z],
      [x + width, z + height],
      [x, z + height],
    ],
    side,
  );
}
function plate(outline: number[][], side: number) {
  const a = outline.map(([x, z]) => point(x, side * 1.08 - 0.035, z));
  const b = a.map((p) => point(p.x, p.y + 0.07, p.z));
  const color = 0x424a40;
  return [
    surface(a, color),
    surface(b.toReversed(), color),
    ...a.map((p, i) => {
      const j = (i + 1) % a.length;
      return surface([p, a[j], b[j], b[i]], color);
    }),
  ];
}
function rivets(side: number) {
  return [-1.6, -1.15, -0.33, 0.33, 1.15, 1.6].flatMap((x) =>
    [1.13, 0.38].map((z) =>
      box(
        x - 0.018,
        side * 1.135 - 0.018,
        z - 0.018,
        0.036,
        0.036,
        0.036,
        0x687163,
      ),
    ),
  );
}
