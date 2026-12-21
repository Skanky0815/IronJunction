import { point as p } from './modular/assembly';
import { surface, box, tube } from './platform-primitives';
import {
  trainValve,
  locoValve,
  axle,
  nickel,
  ebony,
  iron,
  upright,
  type Shapes,
} from './t3-cab-fittings';
import type { Lettering } from './lettering/lettering';
import { ovalLining } from './t3-oval-window';
import { T3 } from './t3-spec';
import { CAB_INSIDE as paint } from './cab-interior';

const bright = 0xb9b59f;
const rows = [
  { x: -1.862, y: -0.92, z: 2.21, text: 'K.P.E.V.' },
  {
    x: trainValve.x - 0.085,
    y: trainValve.y,
    z: trainValve.z - 0.089,
    text: 'ZUG',
  },
  {
    x: locoValve.x - 0.085,
    y: locoValve.y,
    z: locoValve.z - 0.089,
    text: 'LOK',
  },
] as const;

export function brakeLabels(letters: Lettering) {
  for (const { x, y, z, text } of rows) {
    letters.add(
      { text, size: 32, anchor: [0.5, 0.5], fill: bright, font: 'serif' },
      {
        anchor: p(T3.center + x - 0.003, y, z),
        along: Math.PI / 2,
        kx: 0.00121,
        kz: 0.00121,
        bias: 0,
      },
    );
  }
}
function plate({ x, y, z }: (typeof rows)[number]): Shapes {
  const w = y < 0 ? 0.27 : 0.15;
  return [
    box(x + 0.003, y - w / 2, z - 0.036, 0.028, w, 0.072, nickel),
    box(x, y - w / 2 + 0.006, z - 0.031, 0.004, w - 0.012, 0.062, ebony),
    ...[-1, 1].map((side) =>
      axle(x, y + side * (w / 2 - 0.015), z, 0.005, 0.003, nickel),
    ),
  ];
}
function wall(side: number): Shapes {
  const y = side * 1.18;
  return [
    box(-3.956, y - 0.016, 1.48, 2.121, 0.032, 0.698, paint, 'iron'),
    box(-3.956, y - 0.034, 2.175, 2.12, 0.067, 0.052, paint, 'timber'),
    box(-2.586, y - 0.027, 2.23, 0.057, 0.046, 1.185, iron, 'iron'),
    box(-1.851, y - 0.035, 2.215, 0.046, 0.07, 1.185, paint, 'iron'),
    upright(-1.924, y - side * 0.058, 2.465, 0.748, 0.016, nickel),
    ...[2.476, 3.203].map((z) =>
      axle(-1.807, y - side * 0.058, z, 0.025, 0.132, nickel),
    ),
    ...Array.from({ length: 8 }, (_, i) =>
      axle(-1.851, y, 2.304 + 0.146 * i, 0.012, 0.007, 0x84775f),
    ),
  ];
}
function jamb(y: number, x: number) {
  return box(x, y - 0.009, 2.471, 0.024, 0.018, 0.878, iron, 'iron');
}
function ovalAt(y: number) {
  return (i: number, d: number, x: number) => {
    const a = (i * Math.PI) / 24;
    return p(
      x,
      y + (0.214 + d) * Math.sin(a),
      2.91 + (0.345 + d) * Math.cos(a),
    );
  };
}
function frame(side: number, rear = false): Shapes {
  const face = rear ? T3.frameRear + 0.075 : -1.805;
  const dx = rear ? 1 : -1;
  const y = side * 0.75,
    oval = ovalAt(y);
  return [
    ...Array.from({ length: 48 }, (_, i) =>
      surface(
        [
          oval(i, 0.014, face + dx * 0.01),
          oval(i + 1, 0.014, face + dx * 0.01),
          oval(i + 1, 0.045, face + dx * 0.001),
          oval(i, 0.045, face + dx * 0.001),
        ],
        0x191d1b,
      ),
    ),
    ...Array.from({ length: 12 }, (_, i) => {
      const at = oval(4 * i, 0.03, face + dx * 0.006 + (rear ? 0.004 : 0));
      return axle(at.x, at.y, at.z, 0.008, 0.004, bright);
    }),
    ...ovalLining(face, y, 2.91, paint),
    jamb(y - 0.35, rear ? face : -1.823),
    jamb(y + 0.35, rear ? face : -1.823),
  ];
}
function front(): Shapes {
  return [
    box(-1.831, -1.17, 1.475, 0.027, 2.34, 0.982, paint, 'iron'),
    box(-1.859, -1.175, 2.453, 0.057, 2.35, 0.022, paint, 'timber'),
    box(-1.845, -1.185, 3.338, 0.045, 2.37, 0.035, iron, 'iron'),
    box(-1.824, -0.382, 2.474, 0.023, 0.764, 0.864, paint, 'iron'),
    ...rows.flatMap(plate),
    ...[-1, 1].flatMap((side) => [...wall(side), ...frame(side)]),
  ];
}
function upperWall(side: number) {
  const y = 1.19 * side;
  return [
    box(-2.61, y - 0.01, 2.23, 0.805, 0.02, 1.2, paint, 'iron'),
    box(-3.946, y - 0.01, 2.23, 0.54, 0.02, 1.2, paint, 'iron'),
    box(-3.946, y - 0.01, 3.257, 2.13, 0.02, 0.18, paint, 'iron'),
    tube(p(-3.946, y, 3.388), p(-1.847, y, 3.388), 0.023, iron),
  ];
}
function lining() {
  const at = (i: number, x: number) => {
    const y = i * 0.15;
    return p(x, y, 3.67 - 0.1346 * y * y);
  };
  return Array.from({ length: 16 }, (_, i) => {
    const k = i - 8;
    return surface(
      [at(k, -3.96), at(k + 1, -3.96), at(k + 1, -1.81), at(k, -1.81)],
      paint,
      'timber',
    );
  });
}
export const interiorTrim = () => [
  ...front(),
  ...rearWall(),
  ...upperWall(1),
  ...upperWall(-1),
  ...lining(),
];
function rearPost(side: number, x: number): Shapes {
  const y = side * 0.27;
  return [
    ...frame(side, true),
    box(x, side * 0.33 - 0.06, 2.46, 0.018, 0.12, 0.9, paint, 'iron'),
    box(x, side * 1.14 - 0.03, 2.46, 0.017, 0.06, 0.9, paint, 'iron'),
    box(x + 0.017, y - 0.014, 2.46, 0.024, 0.028, 0.81, iron, 'iron'),
    box(
      x + 0.02,
      side * 0.735 - 0.024,
      1.48,
      0.028,
      0.048,
      0.955,
      iron,
      'iron',
    ),
    ...[1.54, 1.81, 2.09, 2.36].map((z) =>
      axle(x + 0.055, side * 0.735, z, 0.009, 0.009, nickel),
    ),
    ...[2.53, 3.18].map((z) => axle(x + 0.058, y, z, 0.009, 0.02, T3.brass)),
  ];
}
function rearWall(): Shapes {
  const x = T3.frameRear + 0.074;
  return [
    box(x, -1.18, 1.46, 0.018, 2.36, 1, paint, 'iron'),
    box(x, -1.18, 3.36, 0.018, 2.36, 0.08, paint, 'iron'),
    box(x, -0.27, 3.25, 0.018, 0.54, 0.11, paint, 'iron'),
    box(x + 0.018, -1.18, 3.346, 0.031, 2.36, 0.039, iron, 'iron'),
    box(x + 0.018, -0.286, 3.243, 0.031, 0.572, 0.034, iron, 'iron'),
    box(x + 0.018, -1.18, 2.397, 0.076, 2.36, 0.058, 0x765034, 'timber'),
    box(x + 0.018, -1.18, 1.46, 0.028, 2.36, 0.095, iron, 'iron'),
    ...[-1, 1].flatMap((side) => rearPost(side, x)),
    ...[-0.94, -0.5, 0.5, 0.94].flatMap((y) => [
      axle(x + 0.102, y, 2.325, 0.031, 0.088, iron),
      axle(x + 0.112, y, 2.325, 0.022, 0.014, T3.brass),
    ]),
    tube(p(x + 0.09, -0.94, 2.325), p(x + 0.09, 0.94, 2.325), 0.017, T3.brass),
  ];
}
