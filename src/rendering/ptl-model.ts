import { panelFrame } from './prussian-panel';
import { locoIdentity } from './loco-plates';
import {
  serviceParts,
  servicePose,
  closed,
  type PtlService,
} from './ptl-service';
import { BAVARIAN_LOCO_PAINT as colors } from './bavarian-loco-paint';
import { bunker } from './ptl-bunker';
import { frontWall } from './ptl-front';
import {
  point as p,
  placeAssembly,
  transform,
  type Part,
} from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import {
  noseWidth,
  black,
  paint,
  sides,
  part,
  chassis,
  ptlAnchors,
} from './ptl-gear';
import { lampShapes } from './loco-lamp-shapes';
import { createLegends, wallSpec } from './lettering/lettering';
import type { Container } from './scene';
const green = paint.body,
  brass = colors.gold,
  trim = colors.lining,
  wood = colors.wood;
const upright = (
  x: number,
  y: number,
  z: number,
  h: number,
  r: number,
  c = black,
) => tube(p(x, y, z), p(x, y, z + h), r, c);
function windowBay(x: number, y: number) {
  const pane = [
    p(x - 0.33, y, 2.35),
    p(x + 0.33, y, 2.35),
    p(x + 0.33, y, 3.2),
    p(x - 0.33, y, 3.2),
  ];
  return { ...surface(pane, colors.glass), alpha: 0.135 };
}
function sideTrim(s: number, altona: boolean) {
  const y = s * 1.275;
  if (altona) return panelFrame(-1.59, 0.93, s * 1.327, 1.36, 2.1);
  return [
    ...[1.34, 2.115].map((z) =>
      box(-1.61, y + s * 0.05 - 0.009, z, 2.56, 0.018, 0.014, trim),
    ),
    ...[-1.61, 0.95].map((x) =>
      box(x, y + s * 0.05 - 0.009, 1.34, 0.014, 0.018, 0.78, trim),
    ),
  ];
}
function sideWall(s: number, altona: boolean) {
  const y = s * 1.275;
  return part('side:' + s, [
    box(-1.68, y - 0.045, 1.26, 2.7, 0.09, 1.09, green),
    box(-1.68, y - 0.045, 3.2, 2.7, 0.09, 0.13, green),
    ...[-1.68, -0.84, 0, 0.84].map((x) =>
      box(x, y - 0.045, 2.34, 0.18, 0.09, 0.87, green),
    ),
    ...[-1.17, -0.33, 0.51].map((x) => windowBay(x, y + s * 0.044)),
    ...(altona
      ? []
      : [box(-0.58, y + s * 0.052 - 0.012, 1.59, 0.5, 0.024, 0.22, black)]),
    box(-1.69, y - 0.06, 2.185, 2.72, 0.12, 0.064, paint.frameShadow),
    ...sideTrim(s, altona),
    ...[-1.65, -0.76, 0.097, 0.986].flatMap((x) =>
      [1.4, 1.75, 2.1, 3.265].map((z) =>
        tube(p(x, y, z), p(x, y + s * 0.056, z), 0.015, paint.frameShadow),
      ),
    ),
  ]);
}
function endWall(s: number) {
  const wall = frontWall();
  if (s > 0) return wall;
  return {
    ...wall,
    id: 'ptl:end:-1',
    yaw: Math.PI,
    origin: p(-0.66),
    shapes: [
      ...wall.shapes,
      ...sides.flatMap((k) => [
        box(
          1.02,
          k * 0.94 - 0.276,
          1.32,
          0.036,
          0.552,
          0.91,
          paint.frameShadow,
        ),
        box(1.056, k * 0.94 - 0.254, 1.35, 0.012, 0.508, 0.85, green),
        tube(p(1.08, k * 0.73, 2.07), p(1.08, k * 0.85, 2.07), 0.018, brass),
      ]),
    ],
  };
}
const roofZ = (y: number) => 3.64 - 0.157 * y * y;
function roof() {
  return part('roof', [
    ...roofSkin(),
    ...sides.map((s) =>
      box(-1.82, s * 1.41 - 0.03, 3.28, 2.94, 0.06, 0.076, black),
    ),
    upright(-1.16, 0, 3.6, 0.16, 0.126),
    upright(-0.52, 0, 3.61, 0.24, 0.113),
    upright(-0.52, 0, 3.85, 0.045, 0.158),
    upright(-0.52, 0, 3.89, 0.12, 0.03, brass),
    box(0.06, -0.41, 3.595, 0.46, 0.82, 0.16, black),
    box(0.015, -0.46, 3.755, 0.55, 0.92, 0.043, black),
    upright(0.82, 0, 3.62, 0.16, 0.105),
    upright(0.82, 0, 3.78, 0.045, 0.153),
    upright(0.82, 0, 3.825, 0.105, 0.035, brass),
  ]);
}
function frontPump(altona: boolean) {
  const y = 0.63;
  return [
    ...(altona
      ? [
          upright(1.285, 0.65, 1.39, 0.33, 0.088),
          ...[1.39, 1.46, 1.53, 1.6, 1.69].map((z) =>
            upright(1.285, 0.65, z, 0.024, 0.105),
          ),
          tube(p(1.285, 0.65, 1.49), p(1.54, 0.63, 1.49), 0.042, black),
          tube(p(1.285, 0.65, 1.71), p(1.285, 0.65, 1.83), 0.024, black),
          tube(p(1.285, 0.65, 1.83), p(1.54, 0.63, 1.89), 0.024, black),
        ]
      : []),
    upright(1.54, y, 1.26, 0.84, 0.078),
    upright(1.54, y, 1.41, 0.28, 0.119),
    upright(1.54, y, 1.83, 0.23, 0.114),
    ...[1.41, 1.67, 1.82, 2.05].map((z) => upright(1.54, y, z, 0.03, 0.135)),
    tube(p(1.54, y, 2.08), p(1.54, 0.48, 2.19), 0.032, black),
    tube(p(1.54, y, 1.74), p(1.02, 0.78, 1.74), 0.024, black),
  ];
}
function boiler(altona: boolean) {
  return part('boiler', [
    ...frontPump(altona),
    tube(p(-0.99, 0, 2.065), p(1, 0, 2.065), 0.519, green),
    tube(p(0.98, 0, 2.065), p(1.87, 0, 2.065), 0.535, black),
    box(1, -0.35, 1.26, 0.84, 0.7, 0.53, black),
    upright(1.58, 0, 2.52, 0.16, 0.22),
    upright(1.58, 0, 2.66, 1.54, 0.145),
    upright(1.58, 0, 4.19, 0.05, 0.192),
    upright(1.58, 0, 4.175, 0.02, 0.157, brass),
    ...sides.flatMap((s) => [
      upright(1.31, s * 0.93, 1.26, 0.055, 0.177, green),
      tube(
        p(1.02, s * 1.25, 2.14),
        p(2.89, s * (noseWidth - 0.045), 2.16),
        0.021,
        black,
      ),
      upright(2.15, s * 1.166, 1.26, 0.9, 0.021),
      tube(p(1.01, s * 0.54, 2.21), p(1.85, s * 0.54, 2.21), 0.019, black),
    ]),
  ]);
}
function railings(e: number) {
  const edge = noseWidth - 0.045,
    x = e > 0 ? 2.89 : -2.83;
  return part('platform:' + e, [
    ...(e < 0
      ? [tube(p(-2.83, -0.44, 2.16), p(-2.83, 0.44, 2.16), 0.024, black)]
      : []),
    ...(e > 0 ? [box(2.86, -0.44, 1.26, 0.04, 0.88, 0.44, black)] : []),
    ...lampShapes(e * 2.73, 1.27),
    ...sides.flatMap((s) => [
      upright(x, s * edge, 1.25, 0.91, 0.022),
      upright(x, s * 0.44, 1.25, 0.91, 0.022),
      tube(p(x, s * 0.44, 2.16), p(x, s * edge, 2.16), 0.024, black),
      tube(p(x, s * edge, 2.16), p(x, s * 0.44, 1.4), 0.022, black),
      ...steps(e, s),
    ]),
  ]);
}
function steps(e: number, s: number) {
  return [
    ...[0.37, 0.66, 0.95].map((z) =>
      box(e * 2.55 - 0.285, s * 1.37 - 0.135, z, 0.57, 0.27, 0.05, black),
    ),
    ...[-0.24, 0.24].map((dx) =>
      box(e * 2.55 - 0.03 + dx, s * 1.18 - 0.12, 1.14, 0.06, 0.24, 0.06, black),
    ),
    ...[-0.24, 0.24].map((dx) =>
      upright(e * 2.55 + dx, s * 1.27, 0.37, 0.84, 0.033, green),
    ),
  ];
}
function interior() {
  return part('cab', [
    box(-1.69, -1.27, 1.26, 2.7, 2.54, 0.05, wood, 'cabWood'),
    box(-1.02, -0.58, 1.31, 0.73, 1.16, 1.07, black),
    ...sides.flatMap((s) => [
      upright(-0.9, s * 0.6, 1.45, 1.27, 0.025, brass),
      tube(p(-0.92, s * 0.6, 2.74), p(-0.857, s * 0.6, 2.74), 0.116, brass),
      tube(
        p(-0.93, s * 0.6, 2.74),
        p(-0.921, s * 0.6, 2.74),
        0.096,
        colors.gauge,
      ),
      upright(-1.32, s * 0.96, 1.31, 0.55, 0.044),
      box(-1.52, s * 0.96 - 0.18, 1.86, 0.39, 0.36, 0.065, wood, 'cabWood'),
      tube(p(-0.1, s * 0.74, 1.31), p(-0.34, s * 0.74, 2.45), 0.026, black),
      upright(-0.34, s * 0.74, 2.43, 0.112, 0.041, brass),
    ]),
  ]);
}
export function placedPtl(
  angle = 0,
  phase = 0,
  view = 'model',
  service: PtlService = closed,
  altona = false,
) {
  const parts: Part[] = [
    { id: 'ptl', origin: p(), shapes: [], anchors: ptlAnchors(phase) },
    ...chassis(phase),
  ];
  if (view !== 'chassis')
    parts.push(
      interior(),
      boiler(altona),
      bunker(),
      ...serviceParts(service, view !== 'cab'),
      ...sides.flatMap((s) => [railings(s), sideWall(s, altona), endWall(s)]),
    );
  if (view !== 'cab' && view !== 'chassis') parts.push(roof());
  return servicePose(
    placeAssembly({ id: 'ptl', parts }, {}).map((q) => ({
      ...q,
      position: transform(q.position, p(), angle),
      angle: q.angle + angle,
    })),
    service,
  );
}
export function ptlLabels(number?: string, dxi = false) {
  const { serial } = locoIdentity(number ?? (dxi ? '2021' : '4529'));
  const height = Math.min(1, 4 / serial.length);
  return dxi
    ? ([
        [serial, 0, 2.034, 0.185 * height, 1.365, serial.length],
        ['D XI', -2.13, 2.087, 0.14, 1.336, 0],
      ] as const)
    : ([
        [serial, -0.33, 1.7, 0.155 * height, 1.342, serial.length],
        ['PtL 2/2', -0.33, 1.91, 0.096, 1.342, 0],
      ] as const);
}
export function ptlSigns(
  obj: Container,
  angle: number,
  side: boolean,
  number?: string,
  dxi = false,
) {
  const labels = createLegends(obj, side);
  const plates = ptlLabels(number, dxi);
  for (const s of sides)
    for (const [text, x, z, h, y, slots] of plates)
      labels.add(
        {
          text,
          fill: colors.lettering,
          anchor: [0.5, 0.5],
          slots: slots || undefined,
        },
        wallSpec(p(x, s * y, z), angle, s, h / 32),
      );
  labels.mount();
}

function roofSkin() {
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i - 8) * 0.18,
      b = a + 0.18;
    const at = (x: number, y: number) => p(x, y, roofZ(y));
    return [
      surface(
        [at(-1.81, a), at(1.11, a), at(1.11, b), at(-1.81, b)],
        black,
        'cabMetal',
      ),
      ...[-1.68, 1.02].map((x) => {
        const edge = [at(x, a), at(x, b), p(x, b, 3.33), p(x, a, 3.33)];
        return surface(x > 0 ? edge.reverse() : edge, green);
      }),
      ...[-1.81, -0.91, 0.18, 1.11].map((x) =>
        tube(at(x, a), at(x, b), 0.016, black),
      ),
    ];
  }).flat();
}
