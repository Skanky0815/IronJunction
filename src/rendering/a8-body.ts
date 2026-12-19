import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { g10RoofZ } from './g10-roof';

export const sides = [-1, 1];
export const decks = [1.29, 2.33];
export const doorHalf = 0.79;
const steel = 0x493a32;
const iron = 0x393a34;
const wood = 0x99533c;
const rows = [0.46, 0.61, 0.76, 0.91];

export function a8Part(
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part {
  return { id: 'v:' + id, parent: 'v', origin, shapes };
}

function slats(x: number, length: number, y: number, z: number) {
  return [
    box(x, y - 0.032, z, length, 0.064, 0.41, wood, 'wagonWood'),
    ...rows.map((h, i) => ({
      ...box(
        x,
        y - 0.017,
        z + h,
        length,
        0.034,
        0.081,
        i % 2 ? wood : 0x904933,
        'wagonWood',
      ),
      faceStyles: { zMax: { color: 0x583929 }, zMin: { color: 0x3c2920 } },
    })),
  ];
}

function hatch(x: number, s: number, z: number) {
  const y = s * 1.39;
  return [
    box(x - 0.24, y - 0.02, z + 0.07, 0.48, 0.04, 0.27, 0x542f23),
    box(x - 0.22, y + s * 0.025 - 0.016, z + 0.09, 0.44, 0.032, 0.23, 0x82412c),
    tube(
      point(x - 0.18, y + s * 0.055, z + 0.32),
      point(x + 0.18, y + s * 0.055, z + 0.32),
      0.018,
      steel,
    ),
    box(x - 0.032, y + s * 0.05 - 0.016, z + 0.045, 0.064, 0.032, 0.12, iron),
  ];
}

function sidePanel(s: number, half: number, e: number) {
  const w = (half - doorHalf) / 3;
  const x = e < 0 ? -half : doorHalf;
  return [
    ...decks.flatMap((z) => slats(x, w * 3, s * 1.34, z)),
    ...[0, 1, 2, 3].map((i) =>
      box(x + i * w - 0.041, s * 1.4 - 0.03, 1.21, 0.082, 0.06, 2.14, steel),
    ),
    ...decks.flatMap((z) =>
      [0, 1, 2].flatMap((i) =>
        z === decks[0] && e === -s && i === (e < 0 ? 0 : 2)
          ? []
          : hatch(x + (i + 0.5) * w, s, z),
      ),
    ),
  ];
}

export function doorOrigin(s: number, z: number, slide = 0) {
  return point(s * slide * 2 * doorHalf, s * 1.49, z);
}

function door(s: number) {
  return [
    ...slats(-doorHalf, doorHalf * 2, 0, 0),
    ...[-0.76, 0, 0.76].map((x) =>
      box(x - 0.032, s * 0.043 - 0.018, 0, 0.064, 0.036, 1, steel),
    ),
    ...[0, 0.96].map((z) =>
      box(-0.8, s * 0.04 - 0.02, z, 1.6, 0.04, 0.052, steel),
    ),
    ...sides.map((e) =>
      box(e * 0.59 - 0.07, s * 0.04 - 0.02, 0.87, 0.14, 0.04, 0.14, iron),
    ),
    tube(
      point(-s * 0.65, s * 0.085, 0.13),
      point(-s * 0.65, s * 0.085, 0.36),
      0.023,
      iron,
    ),
    ...[0.13, 0.36].map((z) =>
      tube(
        point(-s * 0.65, s * 0.085, z),
        point(-s * 0.65, s * 0.032, z),
        0.023,
        iron,
      ),
    ),
  ];
}

export const boardX = (half: number) => half - (half - doorHalf) / 6;
export function a8Side(s: number, half: number, open: boolean) {
  return [
    a8Part('wall:' + s, [
      ...sides.flatMap((e) => sidePanel(s, half, e)),
      box(
        -s * boardX(half) - 0.37,
        s * 1.39 - 0.02,
        1.33,
        0.74,
        0.04,
        0.89,
        0x783c29,
        'wagonWood',
      ),
      ...[1.22, 2.27, 3.3].map((z) =>
        box(-half, s * 1.39 - 0.04, z, half * 2, 0.08, 0.064, steel),
      ),
      ...[1.25, 2.29, 3.33].map((z) =>
        box(s < 0 ? -2.45 : -0.85, s * 1.49 - 0.045, z, 3.3, 0.09, 0.04, iron),
      ),
    ]),
    ...decks.map((z, i) =>
      a8Part('door:' + s + ':' + i, door(s), doorOrigin(s, z, open ? 1 : 0)),
    ),
  ];
}

export function a8End(e: number, half: number) {
  const x = e * half;
  const curve = Array.from({ length: 13 }, (_, i) => 1.36 - (i * 2.72) / 12);
  return a8Part('endWall:' + e, [
    ...decks.flatMap((z) => [
      box(x - 0.035, -1.36, z, 0.07, 2.72, 0.41, wood, 'wagonWood'),
      ...rows.map((h) =>
        box(x - 0.035, -1.36, z + h, 0.07, 2.72, 0.095, wood, 'wagonWood'),
      ),
    ]),
    ...endPosts(x, e),
    surface(
      (e > 0 ? curve : curve.reverse()).map((y) => point(x, y, g10RoofZ(y))),
      wood,
      'wagonWood',
    ),
    ...[1.24, 2.27, 3.32].map((z) =>
      box(x - 0.045, -1.36, z, 0.09, 2.72, 0.06, steel),
    ),
    ...sides.map((s) =>
      tube(
        point(x + e * 0.06, s * 1.32, 3.12),
        a8Lamp(e, s, half),
        0.032,
        iron,
      ),
    ),
  ]);
}
export const a8Lamp = (e: number, s: number, half: number) =>
  point(e * (half + 0.15), s * 1.43, 3.25);

export function a8Roof(half: number, cab: boolean) {
  const l = half + 0.14;
  const p = (x: number, y: number, d = 0) => point(x, y, g10RoofZ(y) + d);
  const strip = (x: number, w: number, y: number, d: number, color: number) =>
    surface(
      [p(x, y, d), p(x + w, y, d), p(x + w, y + 0.185, d), p(x, y + 0.185, d)],
      color,
      d ? undefined : 'wagonRoof',
    );
  return a8Part('roof', [
    ...Array.from({ length: 16 }, (_, i) => {
      const y = -1.48 + i * 0.185;
      const cut = cab && Math.abs(y + 0.0925) < 0.74;
      return [
        strip(-l, l * 2 - (cut ? 0.53 : 0), y, 0, 0x706f65),
        ...[-2, -1, 0, 1, 2].map((j) =>
          strip((j * l) / 3, 0.024, y, 0.008, 0x595950),
        ),
        ...(cut ? [-1] : sides).map((e) =>
          tube(p(e * l, y), p(e * l, y + 0.185), 0.029, 0x4c4940),
        ),
      ];
    }).flat(),
    ...sides.map((s) => tube(p(-l, s * 1.48), p(l, s * 1.48), 0.032, iron)),
  ]);
}

function endPosts(x: number, e: number) {
  return [-1.32, -0.46, 0.46, 1.32].map((y) =>
    box(
      x + e * 0.061 - 0.026,
      y - 0.04,
      1.22,
      0.052,
      0.08,
      g10RoofZ(y) - 1.22,
      steel,
    ),
  );
}
