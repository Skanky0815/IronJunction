import type { TerrainLayout } from '../../rendering/terrain/terrain-weights';
import type { Point } from '../../shared/types';
import { eastEdge } from './shore';
type At = (x: number, y: number) => Point;
export const cottages = [-140, -121, -67, -41, 1, 18, 79, 99, 144, 167];
const entrances = [-92, -23, 54, 123, 190];
export const stationHomes = [541, 561, 575, 591];

function path(points: Point[], width = 3.5): TerrainLayout['paths'][number] {
  return { kind: 'track', width, points };
}
export function districtLanes(at: At) {
  return [
    path([at(-177, -102), at(-155, -95), at(196, -95), at(212, -107)], 4.5),
    ...entrances.map((x) => path([at(x, -74), at(x, -95), at(x + 2, -120)], 4)),
    path(
      [
        at(-162, -127),
        at(-122, -121),
        at(-92, -120),
        at(-55, -125),
        at(-23, -120),
        at(12, -121),
        at(56, -120),
        at(90, -127),
        at(125, -120),
        at(150, -123),
        at(192, -120),
        at(218, -141),
      ],
      3,
    ),
  ];
}

export function districtTrees(at: At) {
  const verge = Array.from({ length: 29 }, (_, i) =>
    at(-155 + i * 12.3, -77 + Math.sin(i * 2) * 0.7),
  ).filter((p) => entrances.every((x) => Math.abs(p.y - at(x, -77).y) > 2.7));
  const groves = [-160, -105, -79, -12, 37, 65, 112, 130, 182].flatMap((x) => [
    at(x, -104),
    at(x - 2, -111),
    at(x + 4, -115),
  ]);
  const margins = [-159, -93, -25, 41, 114, 186].flatMap((x, i) => [
    at(x, -134 - (i % 3) * 3),
    at(x + 3, -141 - (i % 2) * 4),
    at(x - 2, -148 - (i % 3) * 5),
    at(x + 5, -158 - (i % 2) * 4),
  ]);
  return [...verge, ...groves, ...margins];
}

export function gardenPlots(at: At): TerrainLayout['areas'] {
  return [
    [-253, -173, 108, 119],
    [-152, -98, 131, 126],
    [-86, -31, 126, 131],
    [-17, 35, 126, 126],
    [49, 107, 126, 131],
    [122, 181, 126, 127],
  ].map(([a, b, start, end], i) => {
    const edge = Array.from({ length: 9 }, (_, j) => {
      const x = b - ((b - a) * j) / 8;
      return at(x, 29 - eastEdge(x));
    });
    return {
      kind: 'field',
      strength: i % 2 ? 0.84 : 0.73,
      outline: [at(a, -start), at(b, -end), ...edge],
    };
  });
}

export const stationLanes = [
  path(
    [
      { x: 541, y: 38.5 },
      { x: 410, y: 38.5 },
      { x: 382, y: 40 },
    ],
    5.6,
  ),
  path(
    [
      { x: 597, y: -85 },
      { x: 612, y: -94 },
      { x: 646, y: -94 },
      { x: 700, y: -82 },
    ],
    3,
  ),
];

export const approachTrees = [
  [392, -25],
  [411, -25],
  [439, -25],
  [467, -26],
  [502, -26],
  [515, -25],
  [537, -80],
  [555, -81],
  [583, -80],
  [604, -76],
  [607, -69],
  [549, -33],
  [558, -36],
  [570, -32],
  [587, -34],
  [601, -29],
  [553, -24],
  [569, -24],
  [581, -24],
  [423, 42.2],
  [440, 42.2],
  [461, 42.2],
  [488, 42.2],
  [506, 42.2],
  [527, 42.2],
  [548, 42.2],
  [563, 42.2],
  [547, -112],
  [554, -109],
  [574, -113],
  [579, -110],
  [592, -111],
  [599, -108],
  [616, -116],
  [623, -117],
  [664, -94],
  [670, -97],
  [705, -72],
  [711, -68],
  [718, -70],
  [724, -41],
  [730, -37],
  [738, -44],
].map(([x, y]) => ({ x, y }));
