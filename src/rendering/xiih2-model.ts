import { XIIH2 as g } from '../shared/s3-geometry';
import { G3 as c, g3Part } from './g3-spec';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { squareHandleLamp } from './loco-lamp-shapes';
import { axles } from './g3-wheels';
import { wheels } from './s3-motion';
import { frameEnds, line } from './s3-frame';
import { sidePrism } from './g3-shapes';
import { bogie } from './s4-tender';
import { steps } from './s3-tender';
import { turned } from './s9-hatches';
import { lids } from './s3-body';
import { saxonBody } from './xiih2-body';
import type { G3Motion } from './g3-motion';
import type { G3Variant } from './g3-model';
import { saxonSteel } from './loco-paint';
const sides = [-1, 1];
function paint(rim: boolean, shape: Part['shapes'][number]) {
  if (shape.color === c.green) return { ...shape, color: 0x35432f };
  if (shape.color === c.greenLight) return { ...shape, color: 0x48583f };
  if (!rim && shape.color === c.motion) return { ...shape, color: saxonSteel };
  return shape;
}
export function rollwagenParts(
  variant: G3Variant,
  m: G3Motion,
  moving: boolean,
) {
  const bare = variant === 'chassis';
  const parts: Part[] = wheels(m.rotation, moving, g);
  if (!moving) {
    parts.push(
      frame(),
      ...sides.map(cylinder),
      ...frameEnds('xiih2', g.front, g.rear, g.bufferReach),
      tenderFrame(),
    );
    if (!bare)
      parts.push(...saxonBody(), frontFittings(), firemanTank(), ...tender());
  }
  if (!bare) parts.push(lids(m.sand, 0, 'xiih2')[0], waterLid(m.water));
  return parts.map((part) => ({
    ...part,
    shapes: part.shapes.map((shape) => paint(part.id.endsWith(':rim'), shape)),
  }));
}
function frame() {
  return g3Part('frame', [
    ...axles(g.drivers, g.radius),
    ...axles(g.leading, g.leadingRadius),
    box(-2.16, -0.48, 0.91, 2.1, 0.96, 0.35, c.red),
    box(-0.42, -0.49, 0.37, 1.56, 0.98, 1.02, c.black),
    box(5.42, -0.56, 0.68, 1.08, 1.12, 1.46, c.darkRed),
    box(7.38, -1.35, 1.13, 0.845, 2.7, 0.06, c.black),
    ...sides.flatMap(frameSide),
  ]);
}
function frameSide(s: number) {
  return [
    box(-1.65, s * 0.56 - 0.06, 0.82, 9.03, 0.12, 0.65, c.red),
    box(7.38, s * 0.56 - 0.06, 0.82, 0.845, 0.12, 0.31, c.red),
    box(4.52, s * 0.64 - 0.045, 0.49, 2.89, 0.09, 0.28, c.darkRed),
    box(7.96, s * 0.76 - 0.045, 0.12, 0.09, 0.09, 1.03, c.red),
    ...g.drivers.flatMap((x) => [
      box(x - 0.42, s * 0.92 - 0.043, 0.305, 0.84, 0.086, 0.095, c.red),
      box(x + 0.81, s * 0.79 - 0.058, 0.62, 0.073, 0.116, 0.75, c.darkRed),
      tube(
        p(x - 0.46, s * 0.92, 0.34),
        p(x - 0.46, s * 0.92, 1.43),
        0.029,
        c.red,
      ),
    ]),
    ...walkway(s),
    ...g.drivers.flatMap((x) => arch(x, s)),
    box(3.76, s * 1.15 - 0.06, 0.91, 0.1, 0.12, 0.62, c.red),
  ];
}
function arch(x: number, s: number) {
  const arc = Array.from({ length: 13 }, (_, i): [number, number] => {
    const a = 0.43 * (i / 6 - 1);
    return [x + 0.875 * Math.sin(a), 0.785 + 0.875 * Math.cos(a)];
  });
  return [
    ...sidePrism(arc, s * 0.7, s * 0.93, c.green),
    ...line(arc, s * 0.936, c.black, 0.014),
  ];
}
function cylinder(s: number) {
  const y = s * 1.15,
    at = (x: number) => p(x, y, 0.785);
  return g3Part('cylinder:' + s, [
    tube(at(5.49), at(6.41), 0.374, c.green),
    ...[5.46, 6.38].map((x) => tube(at(x), at(x + 0.055), 0.387, c.black)),
    tube(at(6.43), at(6.52), 0.284, c.black),
    tube(at(6.52), at(6.81), 0.061, c.gearSteel),
    box(5.5, y - 0.245, 0.79, 0.9, 0.49, 0.59, c.green),
    tube(p(5.37, y, 1.285), p(6.5, y, 1.285), 0.173, c.green),
    ...[5.44, 6.39].map((x) =>
      tube(p(x, y, 1.285), p(x + 0.055, y, 1.285), 0.18, c.black),
    ),
    ...[0.66, 0.91].map((z) =>
      box(3.81, y - 0.04, z, 1.69, 0.08, 0.037, c.gearSteel),
    ),
    ...[5.58, 6.32].map((x) =>
      tube(p(x, y, 0.43), p(x, y, 0.36), 0.033, c.brass),
    ),
  ]);
}
function tenderFrame() {
  const [a, b, d, e] = g.tenderAxles,
    span = g.tenderFront - g.shift - g.rear;
  return g3Part(
    'tender-frame',
    [
      ...axles(g.tenderAxles, 0.5, 1.15),
      box(g.rear, -1.325, 1.14, span, 2.65, 0.07, c.black),
      box(-2.48, -0.16, 0.94, 0.56, 0.32, 0.13, c.black),
      ...sides.flatMap((s) => [
        ...bogie(a, b, s),
        ...bogie(d, e, s),
        ...steps(s, -0.17),
        box(g.rear, s * 1.03 - 0.06, 0.94, span, 0.12, 0.2, c.red),
        box(-5.84, s * 0.92 - 0.15, 0.57, 0.6, 0.3, 0.36, c.darkRed),
      ]),
    ],
    'tender',
  );
}
function tender() {
  return [
    g3Part(
      'tank',
      [
        box(-9.16, -1.34, 1.21, 6.09, 2.68, 1.46, c.green),
        box(-3.07, -0.81, 1.21, 0.59, 1.62, 1.07, c.green),
        box(-9.16, -1.34, 2.67, 0.04, 2.68, 0.094, c.green),
        ...sides.flatMap((s) => [
          box(-9.12, s * 1.32 - 0.02, 2.67, 6.05, 0.04, 0.094, c.green),
          box(-3.07, s * 1.28 - 0.025, 1.21, 0.66, 0.05, 1.36, c.green),
        ]),
      ],
      'tender',
    ),
    rearFittings(),
    g3Part('water-neck', neck(), 'tender'),
    g3Part('bunker', sides.flatMap(bunker), 'tender'),
  ];
}

function bunkerEdge(s: number) {
  const edge = Array.from({ length: 9 }, (_, i) => {
    const a = (i * Math.PI) / 16;
    return [-6.72 - 0.77 * Math.cos(a), s * 0.77 * Math.sin(a), 3.22];
  });
  edge.push([-5.05, s * 0.77, 3.39], [-3.14, s * 0.77, 3.25]);
  return edge;
}

function bunker(s: number) {
  const { edge, rim, crest, face } = bunkerPoints(bunkerEdge(s));
  const segments = edge
    .slice(1)
    .flatMap((_, i) => [
      face(
        [rim(i, 2.67), rim(i + 1, 2.67), rim(i + 1, 3.261), rim(i, 3.261)],
        c.green,
      ),
      tube(rim(i, 3.261), rim(i + 1, 3.261), 0.021, c.greenLight),
      face(
        [
          rim(i, 3.22),
          rim(i + 1, 3.22),
          crest(i + 1),
          ...(i < 8 ? [] : [crest(i)]),
        ],
        c.black,
        'coal',
      ),
    ]);
  return [
    ...segments,
    face(
      [rim(10, 2.67), p(-3.14, 0, 2.67), crest(10), rim(10, 3.22)],
      c.black,
      'coal',
    ),
  ];
}

function neck() {
  const { x, z } = g.water;
  return [
    ...sides.map((s) =>
      box(x + s * 0.15 - 0.01, -0.71, 2.67, 0.02, 1.42, z - 2.7, c.green),
    ),
    box(x - 0.14, -0.7, 2.68, 0.28, 1.4, 0.005, c.black),
    ...sides.map((s) =>
      tube(p(x, s * 0.71, 2.67), p(x, s * 0.71, z - 0.03), 0.16, c.green),
    ),
  ];
}

function waterLid(open = 0) {
  const { x, z } = g.water;
  const lid = g3Part(
    'water-lid',
    [
      box(x - 0.17, -0.71, z - 0.025, 0.34, 1.42, 0.034, c.greenLight),
      ...sides.flatMap((s) => [
        tube(
          p(x, s * 0.71, z - 0.025),
          p(x, s * 0.71, z + 0.009),
          0.17,
          c.greenLight,
        ),
        box(x - 0.19, s * 0.38 - 0.042, z, 0.22, 0.084, 0.032, c.black),
      ]),
    ],
    'tender',
  );
  return turned(lid, p(x - 0.17, 0, z - 0.025), open * 1.49, 'y');
}

function walkway(s: number) {
  const edge: [number, number][] = [
    [-2.1, 1.39],
    [-1.42, 1.39],
    [-1.3, 1.57],
    [7.28, 1.57],
    [7.39, 1.53],
    [7.58, 1.34],
    [7.78, 1.23],
    [7.89, 1.2],
    [g.front, 1.2],
  ];
  return edge.slice(1).flatMap(([x, z], i) => {
    const [a, b] = edge[i];
    const strip = (top: number, bottom: number, color: number) =>
      sidePrism(
        [
          [a, b + top],
          [x, z + top],
          [x, z + bottom],
          [a, b + bottom],
        ],
        a >= 7.28 ? 0 : s * 0.71,
        s * 1.4,
        color,
      );
    return [...strip(0, -0.1, c.red), ...strip(0.018, 0, c.black)];
  });
}

function firemanTank() {
  const y = -1.155;
  const at = (x: number) => p(x, y, 1.925);
  return g3Part('fireman-tank', [
    tube(at(3.1), at(4.79), 0.226, c.greenLight),
    ...[3.14, 3.93, 4.71].map((x) => tube(at(x), at(x + 0.032), 0.23, c.brass)),
    ...sides.flatMap((s) => {
      const x = s < 0 ? 3.1 : 4.79;
      const foot = x - s * 0.095;
      const end = x + s * 0.14;
      return [
        box(foot - 0.055, y - 0.135, 1.585, 0.11, 0.27, 0.17, c.black),
        tube(at(x), at(x + s * 0.046), 0.235, c.black),
        tube(at(x + s * 0.046), at(x + s * 0.08), 0.195, c.green),
        tube(at(x + s * 0.08), at(end), 0.063, c.black),
        tube(at(end), p(end, y, 1.68), 0.032, c.black),
        tube(p(end, y, 1.68), p(end, -0.8, 1.59), 0.032, c.black),
      ];
    }),
  ]);
}

function frontFittings() {
  const at = (z: number) => p(7.06, -1.165, z);
  return g3Part('front-fittings', [
    box(7.56, -0.085, 3.015, 0.28, 0.17, 0.051, c.black),
    ...squareHandleLamp(7.77, 0, 3.265, 0.05),
    box(7.28, -0.49, 1.56, 0.24, 0.98, 0.46, c.black),
    tube(at(1.585), at(2.065), 0.173, c.black),
    ...Array.from({ length: 6 }, (_, i) =>
      tube(at(1.62 + i * 0.072), at(1.65 + i * 0.072), 0.188, c.black),
    ),
    tube(at(2.05), at(2.24), 0.078, c.gearSteel),
    tube(at(2.22), at(2.67), 0.169, c.black),
    ...[2.225, 2.61].map((h) => tube(at(h), at(h + 0.035), 0.176, c.brass)),
    tube(at(2.65), at(2.81), 0.072, c.black),
    tube(at(2.78), p(7.06, -0.76, 2.78), 0.038, c.black),
    ...pumpLines(),
  ]);
}

function pumpLines() {
  return [
    ...line(
      [
        [7.06, 1.9],
        [6.79, 1.9],
        [5.35, 1.9],
        [5.08, 1.98],
        [4.92, 1.98],
        [4.92, 1.925],
      ],
      -1.165,
      c.black,
      0.034,
    ),
    ...line(
      [
        [7.06, 2.42],
        [6.78, 2.42],
        [6.63, 2.32],
        [5.02, 2.32],
        [4.74, 2.24],
        [4.65, 2.12],
      ],
      -1.165,
      c.black,
      0.042,
    ),
  ];
}

function rearFittings() {
  return g3Part(
    'rear-fittings',
    [
      box(-9.52, -0.83, 1.21, 0.36, 1.66, 0.53, c.green),
      box(-9.54, -0.85, 1.74, 0.38, 1.7, 0.04, c.greenLight),
      tube(p(-9.32, -0.91, 2.345), p(-9.32, 0.91, 2.345), 0.17, c.green),
      ...sides.map((s) =>
        box(-9.32, s * 0.68 - 0.045, 2.14, 0.16, 0.09, 0.13, c.black),
      ),
    ],
    'tender',
  );
}

function bunkerPoints(edge: number[][]) {
  const rim = (i: number, z: number) => p(edge[i][0], edge[i][1], z);
  const crest = (i: number) =>
    p(Math.max(-6.72, edge[i][0]), 0, edge[i][2] + (i < 9 ? 0.12 : 0));
  const face = (
    points: ReturnType<typeof p>[],
    color: number,
    material?: 'coal',
  ) => surface(edge[1][1] > 0 ? points.reverse() : points, color, material);
  return { edge, rim, crest, face };
}
