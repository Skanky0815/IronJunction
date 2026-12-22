import { BAY243 as B } from '../shared/bay243';
import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { brakeCabGlass, brakeCabInterior } from './brake-cab-interior';

export const green = 0x405a40,
  trim = 0x263e2b,
  iron = 0x30332e,
  brass = 0xb99b62;
export const sides = [-1, 1];
export const part = (
  name: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: 'bay243:' + name,
  parent: 'bay243',
  origin,
  shapes,
});
const eave = 3.38;
const at = (s: number, offset = 0) => s * (B.width / 2 + offset);
function boards(
  s: number,
  a: number,
  b: number,
  z = B.floor,
  h = eave - z,
  offset = 0,
) {
  const panel = wallPanel(s, a, b, z, h, offset);
  const lines = Array.from({ length: 13 }, (_, i) => B.floor + (i + 1) * 0.154)
    .filter((t) => t > z && t < z + h - 0.008)
    .map((t) =>
      surface(
        [
          point(a, at(s, offset + 0.002), t),
          point(b, at(s, offset + 0.002), t),
          point(b, at(s, offset + 0.002), t + 0.008),
          point(a, at(s, offset + 0.002), t + 0.008),
        ],
        trim,
      ),
    );
  return [panel, ...lines];
}
function windowPanel(
  s: number,
  x: number,
  w: number,
  bars = false,
  offset = 0,
) {
  const a = x - w / 2,
    b = x + w / 2,
    y = at(s, offset),
    z = 2.24,
    h = 0.76;
  return [
    ...boards(s, a, b, B.floor, z - B.floor, offset),
    ...boards(s, a, b, z + h, eave - z - h, offset),
    ...brakeCabGlass(point(a, y - 0.025 * s, z), w, h, 'y'),
    ...[a, b].map((u) => box(u - 0.029, y - 0.044, z, 0.058, 0.088, h, trim)),
    ...[z, z + h].map((t) =>
      box(a - 0.03, y - 0.048, t - 0.033, w + 0.06, 0.096, 0.066, trim),
    ),
    ...windowFrame(x, y, z, w, h),
    ...(bars ? grille(x, y + s * 0.036, w, z) : []),
  ];
}
function grille(x: number, y: number, w: number, z: number) {
  return [
    ...[-2, -1, 0, 1, 2].map((i) =>
      tube(
        point(x + i * 0.094, y, z),
        point(x + i * 0.094, y, z + 0.76),
        0.012,
        iron,
      ),
    ),
    box(x - w / 2, y - 0.02, z + 0.36, w, 0.04, 0.044, trim),
  ];
}
function leaf(s: number, a: number, b: number, glass: boolean, hinge: number) {
  const y = at(s, 0.046),
    x = hinge < 0 ? a : b,
    handle = hinge < 0 ? b - 0.075 : a + 0.075;
  return [
    ...(glass
      ? windowPanel(s, (a + b) / 2, b - a, false, 0.029)
      : boards(s, a, b, B.floor, 1.9, 0.029)),
    ...[a, b].map((u) =>
      box(u - 0.023, y - 0.03, B.floor, 0.046, 0.06, 1.91, trim),
    ),
    ...[1.29, 2.18, 3.15].map((z) =>
      box(a, y - 0.03, z - 0.025, b - a, 0.06, 0.05, trim),
    ),
    ...[1.48, 2.16, 2.96].map((z) =>
      tube(point(x, y, z), point(x, y, z + 0.095), 0.031, iron),
    ),
    tube(
      point(handle, y + s * 0.055, 2.02),
      point(handle + hinge * 0.102, y + s * 0.055, 2.02),
      0.016,
      brass,
    ),
    box(handle - 0.025, y - 0.058, 1.94, 0.05, 0.116, 0.12, iron),
  ];
}
function service(s: number) {
  const window = windowPanel(s, -2, 0.68);
  return [
    ...boards(s, -3.6, -3.3),
    ...(s > 0
      ? [
          ...leaf(s, -3.3, -2.68, false, -1),
          ...boards(s, -3.3, -2.68, 3.16, 0.22),
        ]
      : boards(s, -3.3, -2.68)),
    ...boards(s, -2.68, -2.34),
    ...window,
    ...boards(s, -1.66, -0.61),
  ];
}
function side(s: number) {
  return [
    part('side:' + s, [
      ...service(s),
      ...boards(s, 0.61, 1.72),
      ...windowPanel(s, 2.06, 0.68, true),
      ...boards(s, 2.4, 3.6),
      ...[-3.56, -2.57, -1.61, -0.626, 0.626, 1.61, 2.67, 3.56].map((x) =>
        box(x - 0.038, at(s) - 0.038, B.floor, 0.076, 0.076, 2.13, trim),
      ),
      ...[1.27, 2.16, 3.345].flatMap((z) =>
        [-3.6, 0.61].map((a) =>
          box(a, at(s) - 0.021, z - 0.024, 2.99, 0.042, 0.048, trim),
        ),
      ),
      box(1.86, at(s, 0.024) - 0.018, 1.41, 0.56, 0.036, 0.47, 0x202720),
      box(1.82, at(s, 0.04) - 0.038, 1.88, 0.64, 0.076, 0.038, iron),
    ]),
    part('double-door:' + s, [
      ...leaf(s, -0.61, 0, false, -1),
      ...leaf(s, 0, 0.61, true, 1),
      ...boards(s, -0.61, 0, 3.16, 0.22),
    ]),
  ];
}
function end(d: number) {
  const x = d * 3.6;
  return part('end-wall:' + d, [
    box(
      x - d * 0.035 - 0.035,
      -1.27,
      B.floor,
      0.07,
      2.54,
      2.12,
      green,
      'coachPaint',
    ),
    box(x - 0.034, -1.34, 1.155, 0.068, 2.68, 0.12, green, 'coachPaint'),
    ...endPlanks(x, d),
    ...[-1.24, -0.46, 0.46, 1.24].map((y) =>
      box(x - 0.04, y - 0.038, B.floor, 0.08, 0.076, 2.13, trim),
    ),
    ...[1.32, 2.27, 3.22].map((z) =>
      box(x - 0.033, -1.29, z, 0.066, 2.58, 0.06, trim),
    ),
    ...endBraces(x, d),
  ]);
}
export function bay243Body() {
  return [
    ...sides.flatMap(side),
    ...sides.map(end),
    interior(),
    brakeCabInterior(
      'bay243:brake-cab-interior',
      'bay243',
      point(-2.87, 0.48, 2.09),
      Math.PI,
    ),
  ];
}

function wallPanel(
  s: number,
  a: number,
  b: number,
  z: number,
  h: number,
  offset: number,
) {
  return box(
    a,
    at(s, offset - 0.032) - 0.032,
    z,
    b - a,
    0.064,
    h,
    green,
    'coachPaint',
  );
}

function windowFrame(x: number, y: number, z: number, w: number, h: number) {
  return sides.map((d) =>
    box(
      x + d * (w / 2 - 0.044) - 0.012,
      y - 0.023,
      z + 0.042,
      0.024,
      0.046,
      h - 0.084,
      0x92734f,
    ),
  );
}

function endPlanks(x: number, d: number) {
  return Array.from({ length: 13 }, (_, i) => {
    const z = B.floor + (i + 1) * 0.154,
      u = x + d * 0.002;
    return surface(
      [
        point(u, -1.27, z),
        point(u, 1.27, z),
        point(u, 1.27, z + 0.008),
        point(u, -1.27, z + 0.008),
      ],
      trim,
    );
  });
}

function interior() {
  return part('interior', [
    box(
      -1.16,
      -1.264,
      B.floor,
      0.05,
      2.528,
      2.08,
      0x826b4c,
      'wagonInteriorWood',
    ),
    box(-3.52, -1.255, 1.265, 0.85, 1.17, 1.99, 0x6a563c, 'wagonInteriorWood'),
    box(2.78, -1.24, 1.26, 0.72, 2.45, 0.082, 0x917456, 'wagonInteriorWood'),
    box(-3.52, -0.09, 1.27, 1.22, 1.32, 0.82, 0x695a40, 'wagonInteriorWood'),
  ]);
}

function endBraces(x: number, d: number) {
  return sides.flatMap((s) =>
    [1.46, 2.42].map((z) =>
      tube(
        point(x + d * 0.053, s * 1.14, z),
        point(x + d * 0.053, s * 0.79, z + 0.58),
        0.024,
        iron,
      ),
    ),
  );
}
