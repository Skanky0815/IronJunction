import type { BayTank } from '../shared/bay-tanks';
import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import type { WagonPlate } from './goods-wagon-plates';

const sides = [-1, 1],
  steel = 0x90999e,
  shell = 0xcad3d9,
  edge = 0xb1bdc2;
function outline(x: number, rise: number) {
  return Array.from({ length: 24 }, (_, i) => {
    const a = (2 * Math.PI * i) / 24;
    const curve = (u: number) => Math.sign(u) * Math.abs(u) ** 0.4;
    return point(
      x,
      1.248 * curve(Math.cos(a)),
      2.177 + rise * curve(Math.sin(a)),
    );
  });
}
function vessel(half: number, rise: number) {
  const a = outline(-half, rise),
    b = outline(half, rise);
  return [
    surface([...a].reverse(), shell, 'locomotivePaint'),
    surface(b, shell, 'locomotivePaint'),
    ...a.map((p, i) => {
      const j = (i + 1) % a.length;
      return surface([p, a[j], b[j], b[i]], shell, 'locomotivePaint');
    }),
  ];
}
function fasteners(half: number, s: number, z: number) {
  const count = Math.floor((2 * half) / 0.085);
  return Array.from({ length: count }, (_, i) => {
    const x = (i - (count - 1) / 2) * 0.085;
    return surface(
      [
        point(x - 0.014, s * 1.257, z),
        point(x, s * 1.257, z + 0.014),
        point(x + 0.014, s * 1.257, z),
        point(x, s * 1.257, z - 0.014),
      ],
      0x858f91,
    );
  });
}
function seams(half: number, s: number) {
  const xs =
    half > 2
      ? [-half + 0.04, -0.83, 0.83, half - 0.04]
      : [-half + 0.04, half - 0.04];
  return [
    ...xs.map((x) =>
      box(x - 0.02, s * 1.246 - 0.009, 1.865, 0.04, 0.018, 0.624, edge),
    ),
    ...[1.93, 2.424].flatMap((z) => [
      box(-half, s * 1.246 - 0.009, z - 0.018, 2 * half, 0.018, 0.036, edge),
      ...fasteners(half, s, z),
    ]),
  ];
}
function hatch(z: number) {
  return [
    box(-0.49, -0.505, z - 0.05, 0.98, 1.01, 0.1, edge),
    tube(point(0, 0, z), point(0, 0, z + 0.106), 0.32, steel),
    tube(point(0, 0, z + 0.106), point(0, 0, z + 0.14), 0.35, edge),
    tube(point(0, 0, z + 0.14), point(0, 0, z + 0.24), 0.029, steel),
    tube(point(-0.12, 0, z + 0.24), point(0.12, 0, z + 0.24), 0.02, steel),
    ...sides.map((s) =>
      box(0.38 * s - 0.055, -0.55, z - 0.06, 0.11, 1.1, 0.17, steel),
    ),
  ];
}
function saddle(u: number, rise: number) {
  return box(
    u - 0.08,
    -1.16,
    1.157,
    0.16,
    2.32,
    2.22 - rise - 1.157,
    0xb6bfc4,
    'locomotivePaint',
  );
}
export function tankShells(t: BayTank): Part[] {
  const half = t.cab ? 2.507 : 1.248,
    rise = t.cab ? 0.522 : 0.585;
  const supports = t.cab ? [-2, -1, 0, 1, 2] : [-0.84, 0, 0.84];
  return t.centers.map((x, i) => ({
    id: 'kessel:bay-shell:' + i,
    parent: 'kessel',
    origin: point(x),
    shapes: [
      ...vessel(half, rise),
      ...sides.flatMap((s) => seams(half, s)),
      ...hatch(2.177 + rise),
      ...supports.map((u) => saddle(u, rise)),
      ...sides.map((s) =>
        tube(
          point(s * (half - 0.025), -1.04, 2.177 + rise - 0.075),
          point(s * (half - 0.025), 1.04, 2.177 + rise - 0.075),
          0.026,
          edge,
        ),
      ),
    ],
  }));
}
function gilt(
  x: number,
  z: number,
  lines: string[],
  size: number,
): WagonPlate[] {
  const front: WagonPlate = {
    x,
    y: 1.266,
    z: z + size * (0.84 + 0.625 * (lines.length - 1)),
    mark: null,
    height: 0,
    ink: 0xffcf56,
    caption: { district: '', lines, size },
  };
  const shift = size * 0.075;
  return [
    {
      ...front,
      x: x + shift,
      reverseX: x - shift,
      y: 1.261,
      z: front.z - shift,
      ink: 0x493622,
    },
    front,
  ];
}
export function bayTankPlates(t: BayTank): WagonPlate[] {
  const x = t.cab ? -1.77 : -1.17;
  return [
    { x: x - 0.52, y: 1.265, z: 2.177, height: 0.342, mark: 'bayern' },
    ...gilt(x + 0.085, 2.177, ['K.BAY.STS.B.', t.number], 0.137),
    ...(t.cab
      ? [
          ...gilt(0.8, 2.248, [t.lettering[0]], 0.116),
          ...gilt(0.8, 2.095, [t.lettering[1]], 0.078),
        ]
      : gilt(1.42, 2.177, t.lettering, 0.148)),
    {
      x: 0,
      y: 1.196,
      z: 1.093,
      mark: null,
      height: 0,
      ink: 0xf0cd75,
      caption: {
        district: '',
        lines: ['K.BAY.STS.B.     ' + t.number],
        size: 0.094,
      },
    },
  ];
}
