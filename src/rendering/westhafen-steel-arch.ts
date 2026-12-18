import { point, type Part, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { BRIDGE_HALF as half } from './westhafen-sites';
import {
  THROUGH_SPACING,
  YARD_DEPTH as deck,
} from '../test-levels/westhafen-layout';

const steel = 0x395451;
const edge = 0x69847a;
const dark = 0x283c3b;
const stone = 0xb9a68b;
const sides = [-1, 1];
const width = THROUGH_SPACING / 2 + 3.46;
const rail = width + 0.69;
const wall = width + 0.34;
const cap = wall + 0.12;
const panels = 20;
const step = (2 * half) / panels;
const axis = (i: number) => (i - panels / 2) * step;
const rise = (i: number) => deck + 0.72 + 18 * (1 - (axis(i) / half) ** 2);
const joint = (i: number, s: number, z = 0) =>
  point(axis(i), s * width, rise(i) + z);
const rod = (a: Vec3, b: Vec3, r: number, color = steel) =>
  tube(a, b, r, color, 'platformIron');
const plate = (
  x: number,
  y: number,
  z: number,
  w: number,
  d: number,
  h: number,
  c = steel,
) => box(x - w / 2, y - d / 2, z, w, d, h, c, 'platformIron');

function rib(i: number, s: number) {
  const corner = (j: number, y: number, z: number) =>
    point(axis(j), s * width + y, rise(j) + z);
  const strip = (a: number, b: number, c: number, d: number, color: number) =>
    surface(
      [
        corner(i, a, b),
        corner(i + 1, a, b),
        corner(i + 1, c, d),
        corner(i, c, d),
      ],
      color,
      'platformIron',
    );
  return [
    strip(-0.49, 0.65, 0.49, 0.65, edge),
    strip(-0.49, -0.65, 0.49, -0.65, dark),
    ...sides.flatMap((k) => [
      strip(k * 0.34, -0.65, k * 0.34, 0.65, steel),
      strip(k * 0.49, 0.56, k * 0.49, 0.65, edge),
      strip(k * 0.49, -0.65, k * 0.49, -0.55, dark),
    ]),
  ];
}

function hanger(i: number, s: number) {
  const x = axis(i),
    y = s * width;
  return [
    plate(x, y, deck + 0.65, 0.24, 0.27, rise(i) - deck - 0.65),
    plate(x, y, rise(i) - 0.83, 0.48, 0.77, 1.35, steel),
    plate(x, y, rise(i) - 0.72, 0.13, 0.86, 1.35, edge),
    plate(x, y, deck - 0.29, 0.51, 0.65, 1.57, steel),
    plate(x, y, deck - 0.29, 0.13, 0.75, 1.57, edge),
  ];
}

function bracing(i: number) {
  const z = rise(i);
  return [
    plate(axis(i), 0, z - 0.27, 0.4, width * 2, 0.54),
    plate(axis(i), 0, z + 0.27, 0.54, width * 2, 0.075, edge),
    ...sides.map((s) =>
      rod(
        joint(i, s, -1.72),
        point(axis(i), s * (width - 1.65), z - 0.18),
        0.14,
      ),
    ),
    ...(i < 16
      ? sides.map((s) => rod(joint(i, s), joint(i + 1, -s), 0.095))
      : []),
  ];
}

function girder(s: number, truss: boolean) {
  const y = s * width;
  return [
    plate(0, y, deck - 0.48, 2 * half, 0.42, 1.33),
    ...[-0.48, 0.85].map((z) =>
      plate(0, y, deck + z, 2 * half, 0.76, 0.11, edge),
    ),
    ...(truss ? lattice(s) : archSide(s)),
    ...[0, panels].map((i) => plate(axis(i), y, deck - 0.55, 1.32, 1.05, 1.98)),
    ...[0.57, 1.15].map((z) =>
      rod(
        point(-half, s * rail, deck + z),
        point(half, s * rail, deck + z),
        0.047,
        dark,
      ),
    ),
    ...Array.from({ length: 41 }, (_, i) =>
      plate(axis(i / 2), s * rail, deck, 0.075, 0.075, 1.18, dark),
    ),
  ];
}

function abutment(s: number) {
  const x = s * (half + 1.55);
  return [
    box(x - 2.25, -wall, 0, 4.5, 2 * wall, deck - 0.95, 0x904e3a, 'brick'),
    box(x - 2.4, -cap, deck - 0.95, 4.8, 2 * cap, 0.38, stone, 'platformStone'),
    ...sides.flatMap((k) => [
      box(
        x - 1.55,
        k * (width - 0.04) - 0.72,
        0,
        3.1,
        1.44,
        deck + 0.93,
        0x995c43,
        'brick',
      ),
      box(
        x - 1.69,
        k * (width - 0.04) - 0.84,
        deck + 0.93,
        3.38,
        1.68,
        0.31,
        stone,
        'platformStone',
      ),
      plate(s * half, k * width, deck - 0.57, 1.36, 1.21, 0.19, dark),
    ]),
  ];
}

function bridge(truss: boolean): Part[] {
  return [
    {
      id: truss ? 'westhafen:steel-truss' : 'westhafen:steel-arch',
      origin: point(),
      shapes: [
        plate(0, 0, deck - 0.39, 2 * half + 1.5, 2 * (rail + 0.13), 0.37, dark),
        ...Array.from({ length: panels - 1 }, (_, i) =>
          plate(axis(i + 1), 0, deck - 0.54, 0.35, 2 * rail, 0.18),
        ),
        ...sides.flatMap(abutment),
        ...sides.flatMap((s) => girder(s, truss)),
        ...Array.from({ length: truss ? 11 : 13 }, (_, i) =>
          truss ? ties(i * 2) : bracing(i + 4),
        ).flat(),
      ],
    },
  ];
}

function archSide(s: number) {
  return [
    ...Array.from({ length: panels }, (_, i) => rib(i, s)).flat(),
    ...Array.from({ length: panels - 1 }, (_, i) => hanger(i + 1, s)).flat(),
  ];
}

const top = deck + 10.6;
function diagonal(i: number, y: number) {
  const x = axis(i),
    next = axis(i + 1);
  const a = i % 2 ? top : deck + 0.45;
  const b = i % 2 ? deck + 0.45 : top;
  const at = (u: number, v: number, t: number) =>
    point(u + v, y + t, u === x ? a : b);
  const strip = (v: number, t: number, w: number, r: number, c: number) =>
    surface(
      [at(x, v, t), at(next, v, t), at(next, w, r), at(x, w, r)],
      c,
      'platformIron',
    );
  return [
    strip(-0.25, -0.16, 0.25, -0.16, steel),
    strip(0.25, 0.16, -0.25, 0.16, steel),
    strip(-0.25, -0.16, -0.25, 0.16, dark),
    strip(0.25, 0.16, 0.25, -0.16, edge),
  ];
}

function lattice(s: number) {
  const y = s * width;
  return [
    plate(0, y, top - 0.44, half * 2, 0.54, 0.88),
    plate(0, y, top + 0.44, half * 2 + 0.7, 0.84, 0.12, edge),
    plate(0, y, top - 0.5, half * 2, 0.72, 0.09, dark),
    ...Array.from({ length: panels }, (_, i) => diagonal(i, y)).flat(),
    ...Array.from({ length: panels + 1 }, (_, i) => [
      plate(
        axis(i),
        y,
        deck + 0.62,
        i % 2 ? 0.17 : 0.36,
        0.38,
        top - deck - 0.8,
      ),
      plate(axis(i), y, i % 2 ? top - 1.11 : deck - 0.29, 1.02, 0.6, 1.52),
      plate(
        axis(i),
        y,
        i % 2 ? top - 1.11 : deck - 0.29,
        0.14,
        0.67,
        1.52,
        edge,
      ),
    ]).flat(),
  ];
}

function ties(i: number) {
  const x = axis(i);
  return [
    plate(x, 0, top - 0.26, 0.4, 2 * width, 0.52),
    ...sides.map((s) =>
      rod(
        point(x, s * width, top - 2.65),
        point(x, s * (width - 2.6), top),
        0.17,
      ),
    ),
    ...(i < panels
      ? sides.map((s) =>
          rod(
            point(x, s * width, top),
            point(axis(i + 2), -s * width, top),
            0.105,
          ),
        )
      : []),
  ];
}

export const steelArch = () => bridge(false);
export const steelTruss = () => bridge(true);
