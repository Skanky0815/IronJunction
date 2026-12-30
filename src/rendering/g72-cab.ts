import { G72 } from '../shared/g9-geometry';
import { G80 } from '../shared/g80-geometry';
import { sidePrism, lengthRevolve } from './g3-shapes';
import { G81 as c, g81Part } from './g81-spec';
import { point as p } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { CAB_FLOOR } from './cab-interior';
import { panelContour } from './prussian-panel';

const offset = G80.cabOffset + 2 * G72.shift;
export const cabRise: [number, number][] = [
  [0.02, 1.23],
  [0.14, 1.25],
  [0.35, 1.345],
  [0.47, 1.36],
];
export function cabBase(s: number) {
  const edges = [
    [-1.93, 1.23],
    ...cabRise.map(([x, z]) => [x - offset, z]),
    [-0.18, 1.36],
  ];
  return edges.slice(1).flatMap(([x, z], i) => {
    const [a, h] = edges[i];
    return sidePrism(
      [
        [a, h],
        [x, z],
        [x, 2.5],
        [a, 2.5],
      ],
      s * 1.23,
      s * 1.3,
      c.green,
    );
  });
}
export function cabBorder(s: number) {
  return panelContour(
    [
      [-1.74, 1.33],
      [-0.91, 1.33],
      [-0.56, 1.46],
      [-0.38, 1.46],
      [-0.28, 1.56],
      [-0.28, 2.24],
      [-0.38, 2.34],
      [-1.74, 2.34],
      [-1.84, 2.24],
      [-1.84, 1.43],
    ],
    s * 1.307,
  );
}
export function driverReservoir() {
  const at = (x: number) => p(x, 1.015, 0.79);
  return g81Part('underfloor-tank:1', [
    ...lengthRevolve(
      0,
      1.015,
      0.79,
      [
        [-0.89, 0],
        [-0.87, 0.16],
        [-0.82, 0.254],
        [-0.74, 0.31],
        [0.56, 0.31],
        [0.64, 0.254],
        [0.69, 0.16],
        [0.71, 0],
      ],
      c.red,
    ),
    ...[-0.68, 0.5].flatMap((x) => [
      tube(at(x - 0.032), at(x + 0.032), 0.325, c.darkRed),
      box(x - 0.032, 0.955, 1.08, 0.064, 0.12, 0.12, c.darkRed),
    ]),
    tube(at(0.7), at(0.79), 0.036, c.red),
    tube(at(0.79), p(0.79, 1.015, 1.19), 0.03, c.red),
  ]);
}

export function compoundFloor(rear: number) {
  const corner = cabRise[0][0] - offset;
  const section = (start: number, end: number, half: number) => ({
    ...box(start, -half, 1.195, end - start, half * 2, 0.035, c.red),
    faceStyles: {
      zMax: { color: CAB_FLOOR, material: 'platformWood' as const },
    },
  });
  return g81Part('cab-floor', [
    section(rear, corner, 1.23),
    section(corner, -0.18, 0.91),
  ]);
}

export function compoundSill() {
  const start = -1.93 + offset;
  return g81Part(
    'cab-sill',
    [-1, 1].flatMap((s) => [
      box(
        start,
        s * 1.28 - 0.04,
        1.11,
        cabRise[0][0] - start,
        0.08,
        0.12,
        c.red,
      ),
      ...cabRise.slice(1).flatMap(([x, z], i) => {
        const [a, h] = cabRise[i];
        return sidePrism(
          [
            [a, h - 0.045],
            [x, z - 0.045],
            [x, z - 0.12],
            [a, h - 0.12],
          ],
          s * 1.24,
          s * 1.32,
          c.red,
        );
      }),
      ...sidePrism(
        [
          [0.47, 1.315],
          [0.82, 1.315],
          [0.47, 1.24],
        ],
        s * 1.24,
        s * 1.32,
        c.red,
      ),
    ]),
  );
}
