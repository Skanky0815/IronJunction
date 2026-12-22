import { BAVARIAN_LOCO_PAINT as c } from './bavarian-loco-paint';
import { point as p, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { part, sides, chassis, lamps, r33Anchors } from './r33-gear';
import { cab } from './r33-cab';
import { hinge, sand } from './r33-points';
import { r33Lids } from './r33-service';
import { servicePose } from './dxi-model';
import { locoIdentity } from './loco-plates';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';
const { black, green, gold, shadow } = c;
function boiler() {
  const barrel = (a: number, b: number, r: number, color: number) =>
    tube(p(a, 0, 2.36), p(b, 0, 2.36), r, color);
  return part('boiler', [
    barrel(-2.04, 2.56, 0.66, green),
    ...[-1.53, -0.42, 1.22, 2.41].flatMap((x) => [
      barrel(x, x + 0.061, 0.675, shadow),
      barrel(x + 0.021, x + 0.033, 0.678, c.lining),
    ]),
    barrel(2.55, 3.63, 0.68, black),
    barrel(2.55, 2.62, 0.695, black),
    barrel(3.57, 3.636, 0.699, black),
    ...chamberFace(),
    box(2.825, -0.465, 1.43, 0.58, 0.93, 0.74, black),
    box(-2.04, -0.632, 1.43, 1.1, 1.264, 0.97, green),
    ...sideSheets(),
    ...sides.flatMap(tankPipes),
    ...sides.flatMap((s) => spring(s)),
  ]);
}
function stack() {
  const at = (i: number, r: number, z: number) =>
    p(
      3.02 + r * Math.cos((i * Math.PI) / 10),
      r * Math.sin((i * Math.PI) / 10),
      z,
    );
  const ring = (z: number, h: number, r: number, color: number) =>
    tube(p(3.02, 0, z), p(3.02, 0, z + h), r, color);
  return part('stack', [
    ring(2.946, 0.166, 0.259, black),
    ring(3.11, 0.047, 0.199, black),
    ...Array.from({ length: 20 }, (_, i) =>
      surface(
        [
          at(i, 0.188, 3.153),
          at(i + 1, 0.188, 3.153),
          at(i + 1, 0.243, 4.04),
          at(i, 0.243, 4.04),
        ],
        black,
      ),
    ),
    ring(4.022, 0.045, 0.255, black),
    ring(4.066, 0.004, 0.22, black),
  ]);
}
function dome(x: number, top: number, r: number) {
  const ring = (z: number, h: number, w: number, color: number) =>
    tube(p(x, 0, z), p(x, 0, z + h), w, color);
  return part(x === sand.x ? 'sand' : 'dome', [
    ring(2.88, 0.151, r + 0.053, shadow),
    ring(3.031, top - 3.131, r, green),
    ring(top - 0.123, 0.014, r + 0.008, c.lining),
    ring(top - 0.1, 0.052, r - 0.012, green),
    ring(top - 0.048, 0.033, r - 0.048, green),
    ring(top - 0.015, 0.015, r - 0.099, green),
    ...(x === sand.x
      ? []
      : [
          ring(top, 0.126, 0.055, gold),
          ring(top + 0.087, 0.021, 0.081, black),
        ]),
  ]);
}
function pipes(s: number) {
  const at = (x: number, z: number, y = 0.697) => p(x, s * y, z);
  return part('pipes:' + s, [
    tube(at(-2.02, 2.68), at(3.51, 2.68), 0.018, black),
    ...[-1.52, -0.4, 1.23, 2.42, 3.44].map((x) =>
      tube(at(x, 2.68, 0.37), at(x, 2.68), 0.022, black),
    ),
    tube(at(0.47, 3.145, 0.306), at(0.32, 2.69), 0.034, black),
    tube(at(0.32, 2.69), at(-1.48, 2.61), 0.021, black),
    tube(at(-1.48, 2.61), at(-2.02, 2.61), 0.021, black),
    tube(at(1.58, 2.36, 0.787), at(1.54, 1.96, 0.79), 0.036, green),
    tube(at(2.45, 1.96), at(3.06, 1.92, 0.87), 0.024, black),
    tube(at(0.93, 2.22, 1.027), at(1.54, 1.96, 0.79), 0.031, black),
    tube(at(1.54, 1.96, 0.79), at(2.45, 1.96), 0.024, black),
    tube(at(1.58, 2.36, 0.62), at(1.58, 2.36, 0.845), 0.114, green),
    tube(at(1.58, 2.36, 0.845), at(1.58, 2.36, 0.912), 0.047, gold),
    tube(at(3.46, 2.5, 0.61), at(3.95, 1.44, 1.18), 0.022, black),
  ]);
}
function door() {
  const face = (x: number, l: number, r: number, color: number) =>
    tube(p(hinge.x + x, 0, hinge.z), p(hinge.x + x + l, 0, hinge.z), r, color);
  return {
    ...part('smokebox-door', [
      face(0.002, 0.076, 0.58, black),
      face(0.078, 0.063, 0.535, black),
      face(0.141, 0.032, 0.462, black),
      face(0.173, 0.076, 0.066, gold),
      ...sides.map((s) =>
        tube(
          p(hinge.x, hinge.y, hinge.z + s * 0.21),
          p(3.87, 0.25, 2.36 + s * 0.21),
          0.029,
          black,
        ),
      ),
      ...Array.from({ length: 8 }, (_, i) => {
        const a = (i * Math.PI) / 4,
          y = 0.516 * Math.cos(a),
          z = 2.36 + 0.516 * Math.sin(a);
        return tube(p(3.736, y, z), p(3.846, y, z), 0.028, black);
      }),
    ]),
    anchors: { hinge },
  };
}
function lamp() {
  return part('lamp:top', [
    box(3.51, -0.102, 3.037, 0.284, 0.204, 0.059, black),
    tube(p(3.662, 0, 3.082), p(3.662, 0, 3.23), 0.058, black),
    tube(p(3.53, 0, 3.23), p(3.79, 0, 3.23), 0.144, black),
    tube(p(3.79, 0, 3.23), p(3.802, 0, 3.23), 0.111, c.lamp),
    tube(p(3.66, 0, 3.14), p(3.66, 0, 3.53), 0.051, gold),
  ]);
}
const rest = { entry: 0, water: 0, coal: 0, sand: 0, door: 0, cleaning: 0 };
function root(angle: number, phase: number): Part {
  return {
    id: 'r33',
    origin: p(),
    yaw: angle,
    shapes: [],
    anchors: r33Anchors(phase),
  };
}
export function placedR33(
  angle = 0,
  phase = 0,
  view = 'model',
  m: typeof rest & { remaining?: number | undefined } = rest,
) {
  const parts = [root(angle, phase), ...chassis(phase)];
  if (view !== 'chassis')
    parts.push(
      ...cab(view === 'cab', m.entry),
      boiler(),
      stack(),
      dome(1.77, 3.884, 0.366),
      dome(0.48, 3.51, 0.321),
      ...sides.map(pipes),
      door(),
      lamp(),
      ...lamps(),
      ...r33Lids(m),
    );
  return servicePose(parts, m, 'r33');
}
export const r33DefaultNumber = '4701';
export function r33Labels(number = r33DefaultNumber) {
  const { serial } = locoIdentity(number);
  return [
    [
      serial,
      2.127,
      0.18 * Math.min(1, 4 / serial.length),
      1.378,
      serial.length,
    ],
    ['R 3/3', 2.375, 0.104, 1.342, 0],
  ] as const;
}
export function r33Signs(
  obj: Container,
  angle: number,
  side: boolean,
  number?: string,
) {
  const labels = createLegends(obj, side);
  const plates = r33Labels(number);
  for (const s of sides)
    for (const [text, z, h, y, slots] of plates)
      labels.add(
        {
          text,
          fill: c.lettering,
          anchor: [0.5, 0.5],
          slots: slots || undefined,
        },
        wallSpec(p(-0.895, s * y, z), angle, s, h / 32),
      );
  labels.mount();
}

function spring(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.89, z);
  return [
    tube(at(1.73, 1.43), at(1.73, 1.603), 0.057, black),
    ...[1.506, 1.547, 1.588].flatMap((z, i) =>
      sides.map((k) =>
        tube(
          at(1.73, z),
          at(1.73 + k * (0.46 - i * 0.053), z + 0.083),
          0.025,
          black,
        ),
      ),
    ),
    ...sides.map((k) =>
      tube(
        at(1.73 + k * 0.457, 1.43),
        at(1.73 + k * 0.457, 1.61),
        0.025,
        black,
      ),
    ),
  ];
}
function sideSheets() {
  return sides.flatMap((s) => {
    const a = p(2.905, s * 0.541, 2.594),
      b = p(3.325, s * 0.541, 2.594);
    const d = p(2.865, s * 1.205, 1.43),
      e = p(3.365, s * 1.205, 1.43);
    const u = p(2.905, s * 0.452, 1.43),
      v = p(3.325, s * 0.452, 1.43);
    return [
      surface([a, b, e, d], black, 'cabMetal'),
      surface([b, v, e], black),
      surface([u, a, d], black),
      tube(a, b, 0.021, black),
      tube(a, d, 0.014, black),
      tube(b, e, 0.014, black),
      tube(d, e, 0.026, black),
    ];
  });
}

function tankPipes(s: number) {
  const at = (x: number, y: number, z: number) => p(x, y * s, z);
  return [
    tube(at(-2.6, 1.35, 2.6), at(0.94, 1.35, 2.6), 0.018, black),
    ...[-2.6, -1.47, -0.28, 0.88].map((x) =>
      tube(at(x, 1.31, 2.54), at(x, 1.35, 2.6), 0.017, black),
    ),
    tube(at(-2.21, 1.36, 2.6), at(-2.21, 1.36, 1.62), 0.022, black),
    tube(at(-2.21, 1.36, 1.62), at(-2.04, 1.05, 1.42), 0.022, black),
    tube(at(-1.88, 0.86, 1.554), at(0.47, 0.86, 1.554), 0.038, black),
    tube(at(0.47, 0.86, 1.554), at(0.47, 0.86, 1.82), 0.038, black),
  ];
}

function chamberFace() {
  const at = (x: number, y = 0, z = 0) => p(hinge.x + x, y, hinge.z + z);
  return [
    tube(at(-0.044), at(-0.019), 0.58, black),
    tube(at(-0.019), at(-0.014), 0.515, black),
    ...sides.map((k) =>
      tube(
        at(-0.07, hinge.y, k * 0.21),
        at(0, hinge.y, k * 0.21),
        0.041,
        black,
      ),
    ),
    ...[-1, 0, 1].flatMap((row) =>
      [-1, 0, 1].flatMap((col) => {
        const bore = (x: number) => at(x, col * 0.14, row * 0.122 + 0.07);
        return [
          tube(bore(-0.014), bore(-0.008), 0.052, c.iron),
          tube(bore(-0.008), bore(-0.006), 0.038, black),
        ];
      }),
    ),
    tube(at(-0.014, 0, -0.28), at(0, 0, -0.28), 0.125, c.iron),
  ];
}
