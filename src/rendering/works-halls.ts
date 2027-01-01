import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { buildingWindow } from './building-openings';
import { tiledRoofCaps, tiledRoofSheets } from './building-tiled-roof';

const timber = 0x664a33;
const brick = 0x995d45;
function roof(z: number) {
  const profile = {
    halfLength: 9.45,
    halfDepth: 3.98,
    eave: z,
    rise: 1.75,
    hip: false,
    yaw: 0,
  };
  return [
    ...tiledRoofSheets(profile),
    ...tiledRoofCaps(profile),
    ...[-9, 9].map((x) =>
      surface(
        [point(x, -3.95, z), point(x, 3.95, z), point(x, 0, z + 1.75)],
        timber,
        'sawmillBoard',
      ),
    ),
  ];
}

function truss(x: number, z: number) {
  return [
    box(x - 0.1, -3.6, z - 0.25, 0.2, 7.2, 0.25, timber, 'sawmillBeam'),
    ...[-1, 1].flatMap((s) => [
      box(x - 0.2, s * 3.4 - 0.2, 0, 0.4, 0.4, 0.52, brick, 'hutBrick'),
      box(
        x - 0.11,
        s * 3.4 - 0.11,
        0.52,
        0.22,
        0.22,
        z - 0.52,
        timber,
        'sawmillBeam',
      ),
      tube(
        point(x, s * 3.4, z - 1.42),
        point(x, s * 2.15, z - 0.2),
        0.102,
        timber,
        'sawmillBeam',
      ),
    ]),
  ];
}

export function dryingHall(): Part {
  return {
    id: 'sawmill:storage:drying-hall',
    parent: 'sawmill',
    origin: point(-29, 0),
    shapes: [
      ...roof(4.5),
      ...[-8.85, -3, 3, 8.85].flatMap((x) => truss(x, 4.5)),
      ...[-1, 1].map((s) =>
        box(-9, 3.4 * s - 0.11, 4.24, 18, 0.22, 0.26, timber, 'sawmillBeam'),
      ),
      ...[0, 1, 2, 3, 4].map((i) =>
        box(
          -9,
          -3.52,
          2.1 + i * 0.435,
          18,
          0.1,
          0.32,
          0x927453,
          'sawmillBoard',
        ),
      ),
    ],
  };
}

function screenWall(side: number): Part {
  return {
    id: 'quarry:screen:wall:' + side,
    parent: 'quarry',
    origin: point(21, -15.5 + side * 3.5),
    yaw: side === 1 ? 0 : Math.PI,
    shapes: [
      box(-9, -0.22, 0, 18, 0.22, 6.6, brick, 'hutBrick'),
      box(-9, 0, 0, 18, 0.12, 0.58, 0x716d60, 'stone'),
      ...[-8.8, -3, 3, 8.8].map((x) =>
        box(x - 0.18, 0, 0, 0.36, 0.25, 6.6, brick, 'hutBrick'),
      ),
      ...[-6, 0, 6].flatMap((x) =>
        side > 0
          ? chute(x)
          : [
              box(x - 1.32, 0, 0, 2.64, 0.09, 3.1, timber, 'sawmillBoard'),
              box(x - 1.5, 0, 3.1, 3, 0.18, 0.18, 0x46453e, 'iron'),
              box(x - 0.035, 0.09, 0, 0.07, 0.07, 3.1, 0x46453e, 'iron'),
            ],
      ),
    ],
  };
}

function bins() {
  return [
    box(-9, -0.1, 0, 18, 0.25, 1.8, brick, 'hutBrick'),
    ...[-9, -3, 3, 9].flatMap((x) => [
      box(x - 0.15, 0, 0, 0.3, 5.2, 1.8, brick, 'hutBrick'),
      box(x - 0.18, 0, 1.8, 0.36, 5.2, 0.11, 0x827b69, 'stone'),
    ]),
  ];
}

export function screeningHall(): Part[] {
  return [
    {
      id: 'quarry:screen:hall',
      parent: 'quarry',
      origin: point(21, -15.5),
      shapes: [
        ...roof(6.6),
        ...[-9, 8.78].map((x) =>
          box(x, -3.5, 0, 0.22, 7, 6.6, brick, 'hutBrick'),
        ),
      ],
    },
    ...screenSides(),
    {
      id: 'quarry:screen:bins',
      parent: 'quarry',
      origin: point(21, -9.6),
      shapes: bins(),
    },
  ];
}

function screenSides(): Part[] {
  return [-1, 1].flatMap((s) => [
    screenWall(s),
    ...[-7.3, -4.7, -1.3, 1.3, 4.7, 7.3].map((x) => ({
      id: 'quarry:screen:window:' + x + ':' + s,
      parent: 'quarry',
      origin: point(21 + x, -15.5 + s * 3.52),
      yaw: s === 1 ? 0 : Math.PI,
      shapes: buildingWindow(1.65, 1.85, 4),
    })),
  ]);
}

function chute(x: number) {
  const iron = 0x474440;
  const lip = (s: number) => point(x + s * 0.88, 3.55, 2.1);
  const mouth = (s: number) => point(x + s * 1.12, 0.06, 3.05);
  return [
    box(x - 1.12, 0, 3.05, 2.24, 0.05, 0.68, 0x211e1a, 'iron'),
    surface([mouth(-1), mouth(1), lip(1), lip(-1)], iron, 'iron'),
    ...[-1, 1].map((s) =>
      surface(
        [
          mouth(s),
          lip(s),
          point(x + s * 0.88, 3.55, 2.35),
          point(x + s * 1.12, 0.06, 3.56),
        ],
        iron,
        'iron',
      ),
    ),
    ...[-1, 1].map((s) =>
      tube(point(x + s * 0.86, 0.1, 3.88), lip(s), 0.038, iron, 'iron'),
    ),
  ];
}
