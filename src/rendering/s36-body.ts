import { BAVARIAN_LOCO_PAINT as colors } from './bavarian-loco-paint';
import { frontBraces } from './s36-front';
import type { S36Paint } from './s36-paint';
import { point as p, type Vec3 } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { black, gold, part, line, sides, trim } from './s36-gear';
import { CAB_FLOOR, fireboxBackhead, paintedInside } from './cab-interior';
const z = 2.93,
  r = 0.865;
function loft(at: (u: number, a: number) => Vec3, color: number) {
  return Array.from({ length: 36 }, (_, i) => {
    const a = (i * Math.PI) / 18,
      b = ((i + 1) * Math.PI) / 18;
    return surface(
      [at(0, a), at(0, b), at(1, b), at(1, a)],
      color,
      'locomotivePaint',
    );
  });
}
function nose(smokebox: number) {
  const rings = [
    [8.76, 0.837],
    [9.12, 0.46],
    [9.28, 0.25],
    [9.32, 0.11],
    [9.33, 0.005],
  ];
  return part('smokebox-door', [
    tube(p(8.68, 0, z), p(8.76, 0, z), 0.896, black),
    ...rings.slice(1).flatMap(([x, r], i) =>
      loft((u, a) => {
        const [d, b] = u ? [x, r] : rings[i];
        return p(d, b * Math.sin(a), z + b * Math.cos(a));
      }, smokebox),
    ),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return tube(
        p(8.72, 0.87 * Math.sin(a), z + 0.87 * Math.cos(a)),
        p(8.83, 0.8 * Math.sin(a), z + 0.8 * Math.cos(a)),
        0.026,
        black,
      );
    }),
    box(9.25, -0.116, 2.77, 0.5, 0.232, 0.057, black),
  ]);
}
function dome(x: number, green: number) {
  return [
    tube(p(x, 0, 3.64), p(x, 0, 3.86), 0.46, green),
    tube(p(x, 0, 3.83), p(x, 0, 4.14), 0.407, green),
    tube(p(x, 0, 4.14), p(x, 0, 4.18), 0.424, green),
    ...loft(
      (u, a) =>
        p(
          x + (0.41 - u * 0.21) * Math.sin(a),
          (0.41 - u * 0.21) * Math.cos(a),
          4.18 + 0.067 * u,
        ),
      green,
    ),
    ...(x === 3.48 ? [] : [tube(p(x, 0, 4.24), p(x, 0, 4.25), 0.21, green)]),
  ];
}
const fireboxSections = [
  [1.16, 0.38, 3.69],
  [1.11, 0.65, 3.56],
  [1.04, 0.83, 3.36],
  [0.96, 0.99, 3.06],
  [0.84, 1.15, 2.61],
  [0.72, 1.26, 2.02],
  [0.11, 1.26, 1.16, 1.39],
];
const fireboxEdge = ([x, y, h, back = h]: number[], s: number) => [
  p(-0.52, s * y, back),
  p(x, s * y, h),
];
function firebox(green: number) {
  const edge = fireboxEdge;
  const skin = (points: Vec3[]) => surface(points, green, 'locomotivePaint');
  const panels = fireboxSections.slice(1).flatMap((q, i) => {
    const prev = fireboxSections[i];
    const walls = sides.map((s) => {
      const [a, b] = edge(prev, s),
        [c, d] = edge(q, s);
      return skin(s > 0 ? [a, b, d, c] : [c, d, b, a]);
    });
    const front = skin([
      edge(q, -1)[1],
      edge(q, 1)[1],
      edge(prev, 1)[1],
      edge(prev, -1)[1],
    ]);
    return [...walls, front];
  });
  const last = fireboxSections[fireboxSections.length - 1];
  return part('firebox', [
    ...panels,
    skin([...edge(last, 1), ...edge(last, -1).reverse()]),
    skin([
      edge(last, 1)[0],
      edge(last, -1)[0],
      p(-0.52, -1.26, 1.59),
      p(-0.52, 1.26, 1.59),
    ]),
  ]);
}
function boiler(paint: S36Paint) {
  const green = paint.body;
  return part('boiler', [
    tube(p(-0.67, 0, z), p(7.46, 0, z), r, green),
    tube(p(7.46, 0, z), p(8.7, 0, z), r, paint.smokebox),
    ...[1.16, 2.68, 4.29, 5.94, 7.44, 8.62].flatMap((x) => [
      tube(p(x, 0, z), p(x + 0.09, 0, z), 0.876, black),
      ...(paint.lined ? [x, x + 0.078] : []).map((a) =>
        tube(p(a, 0, z), p(a + 0.015, 0, z), 0.881, colors.lining),
      ),
    ]),
    ...[3.48, 5.2].flatMap((x) => dome(x, green)),
    tube(p(8.04, 0, 3.71), p(8.04, 0, 3.86), 0.34, paint.smokebox),
    tube(p(8.04, 0, 3.83), p(8.04, 0, 4.39), 0.238, paint.smokebox),
    tube(p(8.04, 0, 4.35), p(8.04, 0, 4.47), 0.285, paint.stackRim),
    tube(p(8.04, 0, 4.46), p(8.04, 0, 4.51), 0.347, paint.stackRim),
    tube(p(8.04, 0, 4.509), p(8.04, 0, 4.515), 0.225, black),
    tube(p(1.69, 0, 3.71), p(1.69, 0, 4.15), 0.14, black),
    ...[0.67, 0.88].map((x) => tube(p(x, 0, 3.74), p(x, 0, 4.03), 0.045, gold)),
  ]);
}
function pipes(s: number, paint: S36Paint) {
  const y = s * 0.91;
  return part('pipes:' + s, [
    tube(p(-0.18, y, 3.29), p(8.5, y, 3.29), 0.021, paint.body),
    ...[0.77, 2.14, 3.82, 5.74, 7.14, 8.47].map((x) =>
      tube(p(x, s * 0.755, 3.29), p(x, s * 0.94, 3.29), 0.024, paint.body),
    ),
    ...fireboxPipe(s, y),
    ...line(
      [
        p(3.43, s * 0.402, 3.94),
        p(3.43, y, 3.21),
        p(3.65, y, 2.57),
        p(4.09, y, 2.1),
      ],
      black,
      0.027,
    ),
    box(4.91, s * 0.887 - 0.024, 2.78, 0.57, 0.048, 0.228, black),
    ...trim(s * 0.915, 4.91, 2.78, 0.57, 0.228, gold),
    ...walkway(s, paint.lined),
  ]);
}
function walkway(s: number, lined: boolean) {
  return [
    box(-0.55, s * 1.04 - 0.397, 1.949, 8.1, 0.794, 0.085, black),
    tube(
      p(-0.53, s * 1.44, 1.979),
      p(7.55, s * 1.44, 1.979),
      0.021,
      lined ? colors.lining : black,
    ),
    ...frontBraces(s),
    ...[1.3, 1.7, 2.1, 2.5].map((x) =>
      tube(p(x, s * 0.78, 1.94), p(x, s * 1.24, 2.03), 0.036, black),
    ),
  ];
}
function pump() {
  return part('pump', [
    ...[2.2, 2.88].flatMap((h) => [
      tube(p(2.07, 1.08, h), p(2.07, 1.08, h + 0.37), 0.138, black),
      ...[0, 0.085, 0.17, 0.255, 0.34].map((d) =>
        tube(p(2.07, 1.08, h + d), p(2.07, 1.08, h + d + 0.03), 0.158, black),
      ),
    ]),
    tube(p(2.07, 1.08, 2.03), p(2.07, 1.08, 3.36), 0.075, black),
    ...line(
      [
        p(2.07, 1.08, 3.33),
        p(1.81, 1.08, 3.33),
        p(1.81, 1.08, 2.23),
        p(0.21, 1.08, 2.23),
      ],
      black,
      0.032,
    ),
  ]);
}
function wall(s: number, paint: S36Paint) {
  const green = paint.body;
  const y = s * 1.455;
  return part('cab-wall:' + s, [
    ...paintedInside(
      [
        box(-2.28, y - 0.043, 1.67, 1.81, 0.086, 1.145, green),
        box(-1.51, y - 0.043, 2.81, 1.04, 0.086, 0.2, green),
        box(-1.54, y - 0.043, 3.64, 1.07, 0.086, 0.24, green),
        box(-1.54, y - 0.043, 3, 0.105, 0.086, 0.66, green),
        box(-0.59, y - 0.043, 3, 0.12, 0.086, 0.66, green),
      ],
      s > 0 ? 'yMin' : 'yMax',
    ),
    {
      ...box(-1.435, y - 0.018, 3, 0.846, 0.036, 0.64, colors.glass),
      alpha: 0.31,
    },
    ...(paint.lined ? cabTrim(s) : []),
    tube(p(-2.29, y, 1.66), p(-2.29, y, 3.85), 0.033, black),
    cabStrip(y, green),
    ...windshield(s, green),
  ]);
}
function cabStrip(y: number, green: number) {
  return surface(
    [p(-1.54, y, 3.87), p(-0.52, y, 3.87), p(-0.52, y, 3.9), p(-1.54, y, 3.9)],
    green,
  );
}
function windshield(s: number, green: number) {
  const at = (k: number, h: number) =>
    p(-0.52 + 0.89 * (1 - k), k * s * 1.496, h);
  const panel = (a: number, b: number, l: number, h: number, color = green) => {
    const points = [at(a, l), at(b, l), at(b, h), at(a, h)];
    return surface(s > 0 ? points : points.reverse(), color);
  };
  return [
    ...(s > 0 ? [tube(at(0, 3.79), at(0, 4.22), 0.023, green)] : []),
    panel(0, 1, 1.59, 1.68, black),
    panel(0, 1, 1.68, 2.98),
    panel(0, 0.63, 2.98, 3.87),
    panel(0.94, 1, 2.98, 3.87),
    ...frontWindow(at, green, s),
    ...gable(at, green, s),
  ];
}
function roofPoint(i: number, front: boolean) {
  const y = (i - 10) * 0.159;
  return p(
    front ? 0.45 - (0.89 / 1.496) * Math.abs(y) : -2.97,
    y,
    4.22 - 0.151 * y * y,
  );
}
function cab(lined: boolean) {
  const at = roofPoint,
    edge = lined ? colors.lining : black;
  return part('cab', [
    {
      ...box(-2.49, -1.47, 1.59, 1.97, 2.94, 0.095, black),
      faceStyles: { zMax: { color: CAB_FLOOR, material: 'platformWood' } },
    },
    fireboxBackhead({
      x: -0.68,
      bottom: 1.67,
      half: 0.885,
      shoulder: z,
      top: 3.805,
    }),
    ...Array.from({ length: 20 }, (_, i) => [
      surface(
        [at(i, false), at(i, true), at(i + 1, true), at(i + 1, false)],
        black,
        'locomotivePaint',
      ),
      tube(at(i, false), at(i + 1, false), 0.031, black),
    ]).flat(),
    ...sides.map((s) =>
      tube(at(s * 10 + 10, false), at(s * 10 + 10, true), 0.029, edge),
    ),
    box(-1.99, -0.48, 4.18, 0.79, 0.96, 0.095, black),
    tube(p(-2.41, 0, 4.19), p(-2.41, 0, 4.41), 0.046, gold),
  ]);
}
export function body(paint: S36Paint) {
  return [
    cab(paint.lined),
    boiler(paint),
    firebox(paint.body),
    nose(paint.smokebox),
    pump(),
    ...sides.flatMap((s) => [pipes(s, paint), wall(s, paint)]),
  ];
}

function cabTrim(s: number) {
  return line(
    [
      [-2.2, 1.76],
      [-0.55, 1.76],
      [-0.55, 3.76],
      [-1.46, 3.76],
      [-1.46, 2.97],
      [-1.57, 2.75],
      [-2.2, 2.75],
      [-2.2, 1.76],
    ].map(([x, h]) => p(x, s * 1.505, h)),
    colors.lining,
  );
}

function gable(at: (k: number, h: number) => Vec3, green: number, s: number) {
  const top = (k: number) => at(k, 4.22 - 0.151 * (k * 1.496) ** 2);
  return Array.from({ length: 10 }, (_, i) => {
    const a = i / 10,
      b = (i + 1) / 10;
    const points = [at(a, 3.87), at(b, 3.87), top(b), top(a)];
    return surface(s > 0 ? points : points.reverse(), green);
  });
}

function fireboxPipe(s: number, y: number) {
  return line(
    [
      p(-0.36, s * 1.17, 2.81),
      p(1.02, s * 1.17, 2.81),
      p(1.29, y, 2.79),
      p(5.96, y, 2.39),
    ],
    black,
    0.043,
  );
}

function frontWindow(
  at: (k: number, h: number) => Vec3,
  green: number,
  s: number,
) {
  const face = (points: Vec3[], color: number) =>
    surface(s > 0 ? points : points.slice().reverse(), color);
  const arc = Array.from({ length: 11 }, (_, i) => {
    const a = (i * Math.PI) / 10,
      k = 0.785 - 0.155 * Math.cos(a),
      rise = 0.247 * Math.sin(a);
    return { k, low: at(k, 3.225 - rise), high: at(k, 3.565 + rise) };
  });
  const rim = [...arc.map((q) => q.low), ...arc.map((q) => q.high).reverse()];
  return [
    ...arc.slice(1).flatMap((b, i) => {
      const a = arc[i];
      return [
        face([at(a.k, 2.98), at(b.k, 2.98), b.low, a.low], green),
        face([a.high, b.high, at(b.k, 3.87), at(a.k, 3.87)], green),
      ];
    }),
    { ...face(rim, colors.glass), alpha: 0.41 },
    ...line([...rim, rim[0]], black, 0.028),
  ];
}
