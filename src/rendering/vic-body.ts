import { tiltT11Part } from './t11-hinge';
import { coalHinge, sandHinge, waterHinge } from './vic-anchors';
import type { T18Service } from './t18-service';
import { paintedInside } from './cab-interior';
import { interior } from './vic-interior';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { sideWindows, cabEnd } from './vic-windows';
import { olive, black, sides, part, boilerAxis as sill } from './vic-gear';

export function stripe(
  y: number,
  points: number[][],
  color: number,
  r: number,
) {
  return points.map(([x, z], i) => {
    const [u, v] = points[(i + 1) % points.length],
      f = r / Math.hypot(u - x, v - z),
      a = (v - z) * f,
      b = (x - u) * f;
    return surface(
      [
        p(x - a, y, z - b),
        p(u - a, y, v - b),
        p(u + a, y, v + b),
        p(x + a, y, z + b),
      ],
      color,
    );
  });
}
export function trim(y: number, points: number[][]) {
  return [
    ...stripe(y, points, black, 0.038),
    ...stripe(y + Math.sign(y) * 0.006, points, 0xda3823, 0.011),
  ];
}
function tank(s: number) {
  const y = 1.48 * s,
    inner = 0.57 * s;
  return part('tank:' + s, [
    box(-2.15, Math.min(inner, y), 1.73, 2.97, 0.91, sill - 1.73, olive),

    box(0.82, Math.min(inner, y), 2.02, 0.51, 0.91, sill - 2.02, olive),
    box(1.33, Math.min(inner, y), 2.02, 1.87, 0.91, 0.61, olive),
    box(1.96, Math.min(inner, y), 1.73, 1.24, 0.91, 0.29, olive),
    ...[inner, y].map((k) =>
      surface([p(1.33, k, 2.63), p(1.33, k, sill), p(3.2, k, 2.63)], olive),
    ),
    surface(
      [
        p(1.33, y, sill),
        p(1.33, inner, sill),
        p(3.2, inner, 2.63),
        p(3.2, y, 2.63),
      ],
      olive,
    ),
    ...valvePocket(s),
    ...tankTrim(s),
  ]);
}
function waterRings(s: number) {
  const ring = (z: number, inset = 0) =>
    Array.from({ length: 20 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      return p(
        (0.365 - inset) * Math.cos(a),
        (0.204 - inset) * Math.sin(a) + s * 0.204,
        z,
      );
    });
  const base = ring(-0.066),
    rim = ring(0),
    lid = ring(0.029, 0.023);
  return { base, rim, lid };
}
export function waterHatch(s: number, opening: number, hinge = waterHinge(s)) {
  const { base, rim, lid } = waterRings(s);
  const neck = part(
    'water-hatch:' + s,
    [
      ...base.map((q, i) =>
        surface([q, base[(i + 1) % 20], rim[(i + 1) % 20], rim[i]], black),
      ),
      surface(rim, black),
    ],
    hinge,
  );
  const cover = part(
    'hatch:water:' + s,
    [
      ...rim.map((q, i) => {
        const j = (i + 1) % base.length;
        return surface([q, rim[j], lid[j], lid[i]], black);
      }),
      surface(lid, olive),
      tube(p(-0.11, s * 0.34, 0.037), p(0.11, s * 0.34, 0.037), 0.026, black),
    ],
    hinge,
  );
  return [neck, tiltT11Part(cover, 'x', s * opening * 1.41)];
}
function sign(s: number) {
  return [
    box(-3.14, s * 1.5 - 0.018, 2.05, 0.86, 0.036, 0.4, 0xc3ac77),
    box(-3.114, s * 1.519 - 0.006, 2.074, 0.808, 0.012, 0.352, black),
  ];
}
function cabSide(s: number, plate: (s: number) => Part['shapes']) {
  const y = 1.44 * s;
  return part('cab-side:' + s, [
    ...plate(s),
    ...paintedInside(
      [
        ...sideWindows(s),
        box(-5.04, y - 0.04, 1.47, 0.94, 0.08, sill - 1.47, olive),
        box(-3.48, y - 0.04, 1.73, 1.33, 0.08, sill - 1.73, olive),
        box(-3.48, y - 0.04, 1.47, 0.65, 0.08, 0.26, olive),
        box(-4.1, y - 0.036, 1.47, 0.62, 0.072, sill - 1.47, olive),
      ],
      s > 0 ? 'yMin' : 'yMax',
    ),
    ...trim(s * 1.484, [
      [-4.04, 1.61],
      [-3.54, 1.61],
      [-3.54, sill - 0.11],
      [-4.04, sill - 0.11],
    ]),
    ...[-4.11, -3.47].map((x) =>
      tube(
        p(x, s * 1.536, 1.43),
        p(x, s * 1.536, sill + 0.04),
        0.021,
        0xb8a478,
      ),
    ),
  ]);
}
function roof(vent = true) {
  return part('roof', [
    ...roofPanels(),
    ...sides.map((s) =>
      box(-5.16, 1.44 * s - 0.04, 3.755, 3.12, 0.08, 0.039, black),
    ),
    ...sides.map((s) =>
      tube(p(-5.16, s * 1.55, 3.78), p(-2.04, s * 1.55, 3.78), 0.043, black),
    ),
    ...(vent
      ? [
          box(-3.47, -0.59, 3.92, 1.31, 1.18, 0.19, olive),
          box(-3.55, -0.67, 4.1, 1.47, 1.34, 0.056, black),
        ]
      : []),
  ]);
}
function bunkerBase() {
  return [
    box(-5.975, -1.48, 1.79, 0.935, 2.96, sill - 1.79, olive),
    box(-5.775, -1.48, 1.47, 0.735, 2.96, 0.32, olive),
    surface(
      [
        p(-5.975, -1.48, 1.79),
        p(-5.975, 1.48, 1.79),
        p(-5.775, 1.48, 1.47),
        p(-5.775, -1.48, 1.47),
      ],
      olive,
    ),
    ...sides.map((s) =>
      surface(
        [
          p(-5.975, s * 1.48, 1.79),
          p(-5.775, s * 1.48, 1.79),
          p(-5.775, s * 1.48, 1.47),
        ],
        olive,
      ),
    ),
  ];
}
function bunker() {
  return part('bunker', [
    ...bunkerBase(),
    box(-5.975, -1.48, sill, 0.945, 2.96, 2.95 - sill, olive),
    box(-5.995, -1.51, 2.95, 0.995, 3.02, 0.046, black),
    box(-5.905, -1.35, 2.996, 0.795, 2.7, 0.005, 0x151514),
    ...sides.flatMap((s) => [
      ...trim(s * 1.487, [
        [-5.735, 1.54],
        [-4.17, 1.54],
        [-4.17, sill - 0.06],
        [-5.1, sill - 0.06],
        [-5.1, 2.89],
        [-5.905, 2.89],
        [-5.905, 1.81],
      ]),
      ...[1.79, 2.16].map((z) =>
        box(
          z === 1.79 ? -5.45 : -5.875,
          1.51 * s - 0.09,
          z,
          0.32,
          0.18,
          0.036,
          black,
        ),
      ),
    ]),
  ]);
}
export function body(
  m: T18Service,
  tanks = true,
  rear = bunker,
  plate: (s: number) => Part['shapes'] = sign,
  earlyRear?: () => ReturnType<typeof cabEnd>,
) {
  return [
    rear(),
    interior(),
    ...supplyLids(m),
    roof(!earlyRear),
    earlyRear?.() ?? cabEnd(-5.04),
    cabEnd(-2.24),
    ...sides.flatMap((s) => [
      cabSide(s, plate),
      ...(tanks ? [tank(s), ...waterHatch(s, m.water)] : []),
    ]),
  ];
}

function tankTrim(s: number) {
  return trim(s * 1.487, [
    [-3.42, 1.54],
    [-2.92, 1.54],
    [-2.76, 1.79],
    [0.765, 1.79],
    ...corners(-1, 0.155),
    ...corners(1, 0.155).reverse(),
    [2.015, 1.79],
    [3.14, 1.79],
    [3.14, 2.57],
    [1.33, sill - 0.06],
    [-3.42, sill - 0.06],
  ]);
}

function roofPanels() {
  const z = (y: number) => 3.97 - 0.078 * y * y;
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i - 5) * 0.31,
      b = a + 0.31;
    return [
      surface(
        [
          p(-5.16, a, z(a)),
          p(-2.04, a, z(a)),
          p(-2.04, b, z(b)),
          p(-5.16, b, z(b)),
        ],
        black,
      ),
      ...roofEdge(a, b, z),
      ...gable(a, b, z),
    ];
  }).flat();
}

function roofEdge(a: number, b: number, z: (y: number) => number) {
  return [-5.16, -2.04].map((x) =>
    surface(
      [
        p(x, a, z(a)),
        p(x, b, z(b)),
        p(x, b, z(b) - 0.034),
        p(x, a, z(a) - 0.034),
      ],
      black,
    ),
  );
}

function gable(a: number, b: number, z: (y: number) => number) {
  const u = Math.max(-1.47, a),
    v = Math.min(1.47, b);
  const top = (y: number) => z(a) + ((z(b) - z(a)) * (y - a)) / (b - a) - 0.012;
  return [-5.04, -2.15].map((x) =>
    surface(
      [p(x, u, 3.75), p(x, v, 3.75), p(x, v, top(v)), p(x, u, top(u))],
      olive,
    ),
  );
}

function corners(side: number, r: number) {
  return Array.from({ length: 5 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    return [1.39 + side * (0.47 + r * Math.cos(a)), 1.92 + r * Math.sin(a)];
  });
}
function valvePocket(s: number) {
  const back = 0.94 * s,
    face = 1.48 * s;
  return [
    box(0.82, Math.min(back, 0.57 * s), 1.73, 1.14, 0.37, 0.29, black),
    ...sides.flatMap((k) => {
      const arc = corners(k, 0.1);
      const tip = p(1.39 + k * 0.57, face, 2.02);
      return arc.slice(1).flatMap(([x, z], i) => {
        const [u, v] = arc[i];
        return [
          surface([tip, p(u, face, v), p(x, face, z)], olive),
          surface(
            [p(u, face, v), p(u, back, v), p(x, back, z), p(x, face, z)],
            black,
          ),
        ];
      });
    }),
  ];
}

function supplyLids(m: T18Service) {
  return [
    tiltT11Part(
      part(
        'hatch:coal',
        [box(-0.795, -1.35, 0, 0.795, 2.7, 0.057, 0x1f2020)],
        coalHinge,
      ),
      'y',
      m.coal * 1.35,
    ),
    tiltT11Part(
      part(
        'hatch:sand',
        [tube(p(0.108), p(0.108, 0, 0.03), 0.108, olive)],
        sandHinge,
      ),
      'y',
      -m.sand * 1.45,
    ),
  ];
}
