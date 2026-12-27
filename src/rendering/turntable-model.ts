import { point, placeAssembly } from './modular/assembly';
import { surface, box, tube } from './platform-primitives';
import type { Part } from './modular/assembly';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import type { MaterialPalette } from './coal-materials';
import { RADIUS } from '../simulation/turntable';
import { Container } from './scene';
import { gpuModelOf } from './gpu/gpu-routing';

import { RAIL_LEVEL } from './track-style';
import { shedIron, shedGateWood, shedStone } from './engine-shed-layout';

const steel = 0x424f49;
const at = (i: number, r: number, z: number) =>
  point(r * Math.cos((i * Math.PI) / 48), r * Math.sin((i * Math.PI) / 48), z);

function pit(radius: number) {
  return Array.from({ length: 96 }, (_, i) => [
    ...pitWall(i, radius),
    ...ringRail(i, radius - 1),
  ]).flat();
}

function band(i: number, r: number, z: number, t: number, h: number, step = 1) {
  return [at(i, r, z), at(i + step, r, z), at(i + step, t, h), at(i, t, h)];
}

function pitWall(i: number, r: number) {
  const top = band(i, r, 0.34, r + 0.56, 0.34);
  return [
    surface(
      [point(0, 0, 0.06), at(i, r, 0.06), at(i + 1, r, 0.06)],
      0x504b42,
      'mud',
    ),
    surface(band(i, r, 0.06, r, 0.34), 0x805645, 'hutBrick'),
    surface(top, i % 2 ? 0xa99d84 : 0xbeb195, 'platformStone'),
    surface(band(i, r + 0.56, 0.34, r + 0.56, 0.02), 0x927c67, 'hutBrick'),
  ];
}

function ringRail(i: number, r: number) {
  const shapes: Part['shapes'] = [
    surface(
      band(i, r - 0.38, 0.075, r + 0.38, 0.075),
      0x635b50,
      'platformStone',
    ),
    tube(at(i, r, 0.16), at(i + 1, r, 0.16), 0.057, steel, 'platformIron'),
    surface(
      band(i, r - 0.32, 0.11, r + 0.32, 0.11, 0.17),
      steel,
      'platformIron',
    ),
  ];
  if (i % 8 === 0)
    shapes.push(surface(band(i, 1, 0.072, r - 0.4, 0.072, 0.1), 0x393631));
  return shapes;
}

function deck(radius: number) {
  const half = radius - 0.18;
  const shapes: Part['shapes'] = [
    box(
      -half,
      -1.85,
      0.28,
      2 * half,
      3.7,
      0.1,
      0x927454,
      'platformWeatheredWood',
    ),
    tube(point(0, 0, 0.08), point(0, 0, 0.28), 1.25, steel, 'platformIron'),
  ];
  return [...shapes, ...bridgeSide(radius, -1), ...bridgeSide(radius, 1)];
}

function bridgeSide(radius: number, s: number) {
  const half = radius - 0.18,
    y = s * 1.78,
    r = radius - 0.02;
  return [
    shedIron([-r, s * 0.7175 - 0.075, 0.38, 2 * r, 0.15, 0.035]),
    box(
      -r,
      s * 0.7175 - 0.034,
      0.415,
      2 * r,
      0.068,
      RAIL_LEVEL - 0.415,
      0xbfb9a9,
    ),
    shedIron([-half, y - 0.07, 0.2, 2 * half, 0.14, 0.56]),
    shedIron([-half, y - 0.12, 0.75, 2 * half, 0.24, 0.065]),
    ...railing(radius - 0.5, y),
    ...endDrive(s, radius - 1),
  ];
}

function endDrive(s: number, r: number) {
  const x = s * r;
  return [-1, 1].flatMap((f) => {
    const y = f * 1.98;
    return [
      shedIron([x - 0.55, y - 0.24, 0.26, 1.1, 0.48, 0.52]),
      shedStone([x - 0.4, y - 0.25, 0.78, 0.8, 0.5, 0.08]),
      tube(point(x, y, 0.86), point(x, y, 1.35), 0.052, steel, 'platformIron'),
      box(x - 0.13, y - 0.13, 1.35, 0.26, 0.26, 0.34, 0x282e2d, 'platformIron'),
      box(x - 0.14, y - 0.14, 1.44, 0.28, 0.28, 0.13, 0xe6d6a5, 'lampGlass'),
    ];
  });
}

function railing(half: number, y: number) {
  const shapes: Part['shapes'] = [];
  for (const z of [1.18, 1.56])
    shapes.push(
      tube(point(-half, y, z), point(half, y, z), 0.033, steel, 'platformIron'),
    );
  const posts = Math.round(half);
  for (let i = 0; i <= posts; i++) {
    const x = -half + (2 * half * i) / posts;
    shapes.push(
      tube(point(x, y, 0.8), point(x, y, 1.56), 0.038, steel, 'platformIron'),
      shedIron([x - 0.056, y - 0.135, 0.22, 0.112, 0.27, 0.54]),
    );
    if (i < posts)
      shapes.push(
        tube(
          point(x, y, 0.8),
          point(x + (2 * half) / posts, y, 1.55),
          0.022,
          steel,
          'platformIron',
        ),
      );
  }
  return shapes;
}

function booth() {
  const shapes: Part['shapes'] = [
    shedIron([5.7, 1.66, 0.25, 3, 2.1, 0.19]),
    shedGateWood([5.95, 1.88, 0.44, 2.5, 1.68, 0.98]),
    box(5.95, 1.88, 1.42, 2.5, 1.68, 1.21, 0x779292, 'shedGlass'),
    shedIron([5.9, 1.82, 1.37, 2.6, 1.8, 0.09]),
    shedIron([5.9, 1.82, 2.59, 2.6, 1.8, 0.12]),
  ];
  for (const x of [5.92, 6.74, 7.56, 8.38])
    for (const y of [1.84, 3.5])
      shapes.push(shedGateWood([x, y, 0.45, 0.1, 0.1, 2.2]));
  for (const x of [5.91, 8.39])
    shapes.push(shedGateWood([x, 2.67, 1.4, 0.1, 0.1, 1.22]));
  return [...shapes, ...boothRoof()];
}
function boothRoof() {
  const shapes: Part['shapes'] = [];
  for (const y of [1.6, 3.84]) {
    shapes.push(
      surface(
        [
          point(5.7, y, 2.68),
          point(8.7, y, 2.68),
          point(8.7, 2.72, 3.05),
          point(5.7, 2.72, 3.05),
        ],
        0x535650,
        'roofingFelt',
      ),
      shedIron([5.7, y - 0.04, 2.58, 3, 0.08, 0.11]),
    );
  }
  for (const x of [5.94, 8.46])
    shapes.push(
      surface(
        [point(x, 1.83, 2.68), point(x, 3.61, 2.68), point(x, 2.72, 3.05)],
        0x68523a,
        'hutTimber',
      ),
    );
  return shapes;
}

export function createTurntable(
  materials: MaterialPalette,
  angle = 0,
  radius = RADIUS,
) {
  const root = new Container({ label: 'scenery:turntable:24' });
  const layers = [pit(radius), [...deck(radius), ...booth()]].map(
    (shapes, i) => {
      const layer = new ModelLayer();
      const parts = [
        { id: 'turntable-' + i, origin: point(), yaw: i ? angle : 0, shapes },
      ];
      paintAssemblyParts(
        layer,
        placeAssembly({ id: 'turntable', parts }, {}),
        true,
        materials,
        true,
        false,
      );
      root.addChild(layer);
      return layer;
    },
  );
  return {
    root,
    rotate: (yaw: number) => gpuModelOf(layers[1])?.place(0, 0, yaw),
  };
}
