import { point, type Part, type Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

const segments = Array.from({ length: 12 }, (_, i) => i);

function edge(i: number, scale: number, z: number) {
  const a = (i * Math.PI) / 6;
  return point(0.36 * scale * Math.cos(a), 0.245 * scale * Math.sin(a), z);
}

function band(
  from: number,
  to: number,
  bottom: number,
  top: number,
  light: number,
  dark = light,
) {
  return segments.map((i) =>
    surface(
      [
        edge(i, from, bottom),
        edge(i + 1, from, bottom),
        edge(i + 1, to, top),
        edge(i, to, top),
      ],
      i % 2 ? dark : light,
    ),
  );
}

export function wicker() {
  const rows = [0x896038, 0xb6854f, 0x97683c, 0xc49861, 0xa47442, 0xb68953];
  return [
    ...rows.flatMap((color, i) =>
      band(
        0.8 + i * 0.03,
        0.83 + i * 0.03,
        i * 0.055,
        (i + 1) * 0.055,
        color,
        color - 0x100c08,
      ),
    ),
    ...segments.map((i) =>
      surface(
        [
          edge(i - 0.06, 0.81, 0),
          edge(i + 0.06, 0.81, 0),
          edge(i + 0.05, 0.99, 0.33),
          edge(i - 0.05, 0.99, 0.33),
        ],
        0x83592f,
      ),
    ),
    ...band(0.98, 1, 0.33, 0.37, 0x82572e),
    ...band(1, 0.91, 0.37, 0.37, 0xd3a466),
    ...band(0.91, 0.84, 0.37, 0.349, 0xe5d5ad),
    ...band(0.84, 0.76, 0.349, 0.355, 0xc79942, 0xe7be67),
  ];
}

function fish(y: number, sign: number) {
  const at = (x: number, dy: number, z = 0.365) =>
    point(sign * x, y + sign * dy, z);
  const nose = at(0.196, 0),
    tail = at(-0.109, 0),
    ridge = at(0.06, 0, 0.39);
  return [
    surface([tail, at(0.06, -0.05), ridge], 0x526c76),
    surface([ridge, at(0.06, -0.05), nose], 0x526c76),
    surface([tail, ridge, at(0.06, 0.047)], 0xd6e0de),
    surface([ridge, nose, at(0.06, 0.047)], 0xd6e0de),
    surface([at(-0.189, -0.047), tail, at(-0.189, 0.047)], 0x617b83),
  ];
}

const shapes = [
  ...wicker(),
  surface(
    segments.map((i) => edge(i, 0.76, 0.355)),
    0xbad4dd,
  ),
  ...fish(-0.062, 1),
  ...fish(0.062, -1),
  ...[1, -1].map((s) =>
    surface(
      [
        point(s * 0.19, 0, 0.356),
        point(s * 0.23, s * 0.025, 0.378),
        point(s * 0.2, s * 0.082, 0.356),
      ],
      0xf5fcfa,
    ),
  ),
];

export function fishBasket(id: string, origin: Vec3, parent?: string): Part {
  return { id, origin, parent, shapes };
}
