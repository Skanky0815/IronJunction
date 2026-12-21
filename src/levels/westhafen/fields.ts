import { woodEdge } from '../terrain';
export { woodEdge } from '../terrain';
import type { TerrainLayout } from '../../rendering/terrain/terrain-weights';
import type { Point } from '../../shared/types';
import { outerEdge } from './shore';
export const woods = [
  [-232, 103, 27, 11],
  [-147, 95, 34, 14],
  [-29, 95, 27, 14],
  [94, 101, 44, 12],
  [-247, 316, 22, 32],
  [-164, 326, 16, 24],
  [-72, 310, 14, 21],
  [75, 302, 9, 13],
  [128, 295, 23, 10],
  [266, 301, 10, 9],
  [422, 307, 12, 17],
  [522, 221, 34, 48],
  [525, 286, 29, 14],
  [630, 297, 40, 12],
  [754, 218, 46, 71],
  [846, 303, 43, 15],
  [892, 205, 36, 49],
  [-439, 162, 63, 38],
  [-479, 275, 45, 71],
  [-579, 397, 59, 46],
  [-692, 489, 48, 59],
  [-394, 425, 24, 52],
  [-728, 286, 42, 58],
  [-672, 173, 68, 31],
];

function field(a: number, b: number, north: number, south: number, i: number) {
  return {
    kind: 'field' as const,
    strength: 0.61 + 0.11 * (i % 4),
    outline: [
      { x: a, y: north },
      { x: b, y: north + 1.5 * Math.sin(i) },
      { x: b - 3, y: south },
      { x: a + 2, y: south - 2 },
    ],
  };
}

const plots = [
  [-266, -200, 353, 398],
  [-266, -199, 405, 471],
  [-224, -163, 288, 346],
  [560, 631, 158, 236],
  [638, 709, 153, 236],
  [800, 857, 160, 262],
  [-666, -549, 210, 332],
  [-543, -514, 208, 332],
  [-709, -638, 345, 455],
  [-523, -425, 342, 437],
  [-542, -424, 445, 536],
  [-651, -550, 456, 545],
  [-848, -758, 328, 454],
  [-881, -760, 465, 557],
  [-413, -371, 218, 360],
];

const shorePlots = [
  [-148, -86, 291],
  [-61, -6, 292],
  [4, 66, 286],
  [89, 111, 287],
  [148, 246, 289],
  [278, 351, 289],
  [358, 411, 288],
  [434, 476, 283],
  [487, 550, 262],
  [559, 625, 245],
  [634, 716, 245],
  [721, 800, 285],
  [806, 897, 270],
];

function trail(origin: Point, x: number) {
  return origin.y + outerEdge(x - origin.x, true) - 26;
}

function shoreField(origin: Point, a: number, b: number, n: number, i: number) {
  const plot = field(a, b, n, 0, i);
  const steps = Math.ceil((b - a) / 6);
  const edge = Array.from({ length: steps + 1 }, (_, j) => {
    const x = b - ((b - a) * j) / steps;
    return { x, y: trail(origin, x) - 3.5 };
  });
  plot.outline.splice(2, 2, ...edge);
  return plot;
}

export function portFields(origin: Point): TerrainLayout['areas'] {
  return [
    ...plots.map(([a, b, n, s], i) => field(a, b, n, s, i)),
    ...shorePlots.map(([a, b, n], i) => shoreField(origin, a, b, n, i)),
    ...farmPlots(),
    ...woods.flatMap(([x, y, w, h]) => {
      const edge = (margin: number) =>
        Array.from({ length: 20 }, (_, j) => {
          const a = (j * Math.PI) / 10;
          const r = woodEdge(a, x);
          return {
            x: x + (w + margin) * r * Math.cos(a),
            y: y + (h + margin) * r * Math.sin(a),
          };
        });
      return [
        { kind: 'meadow' as const, outline: edge(4) },
        { kind: 'forest' as const, strength: 0.52, outline: edge(0) },
      ];
    }),
  ];
}

const lane = (...points: number[][]) => ({
  kind: 'track' as const,
  width: 4.2,
  strength: 0.93,
  points: points.map(([x, y]) => ({ x, y })),
});
function rearLanes() {
  return [
    lane([-296, 401], [-264, 401], [-229, 402], [-194, 401], [-177, 395]),
    lane(
      [-296, 355],
      [-259, 351],
      [-212, 351],
      [-158, 350],
      [-156, 311],
      [-159, 286],
      [-159, 248],
    ),
    lane(
      [-159, 286],
      [-109, 286],
      [-46, 287],
      [-1, 285],
      [33, 281],
      [84, 281],
      [125, 285],
      [201, 286],
      [250, 285],
      [318, 285],
      [383, 286],
      [446, 278],
      [481, 279],
    ),
  ];
}
export function fieldPaths(origin: Point): TerrainLayout['paths'] {
  const join = (x: number) => [x, trail(origin, x)];
  return [
    ...rearLanes(),
    lane([711, 240], [714, 197], [708, 166], [674, 167], [635, 169]),
    lane([-546, 442], [-488, 442], [-421, 441], [-420, 514], [-433, 544]),
    lane([-765, 338], [-753, 397], [-754, 459], [-823, 461], [-862, 456]),
    lane([-1, 248], [-1, 285], [1, 309], join(-1)),
    lane([85, 248], [85, 281], [85, 305], join(85)),
    lane([250, 248], [250, 285], [248, 296], join(249)),
    lane([480, 245], [481, 279], [482, 301], join(481)),
    lane([481, 241], [556, 239], [633, 241], [711, 240], [724, 264]),
    lane([633, 241], [630, 267], [632, 285], join(637)),
    lane([-765, 338], [-677, 337], [-540, 338], [-421, 338], [-359, 332]),
    lane([-546, 338], [-534, 406], [-546, 442], [-546, 541], [-566, 563]),
    lane([-666, 551], [-602, 552], [-510, 545], [-433, 544], [-389, 533]),
  ];
}
export const farms = [
  [-31, 286],
  [343, 285.5],
  [593, 240],
  [-690, 337],
  [-492, 338],
  [-224, 351],
  [674, 167],
  [-474, 442],
  [-815, 460],
];
export function farmPlots(
  sites = farms,
  pens = paddocks,
): TerrainLayout['areas'] {
  return [...sites.flatMap(farmGround), ...grassPlots(pens)];
}
function farmGround([x, y]: number[]): TerrainLayout['areas'] {
  return [
    {
      kind: 'meadow' as const,
      outline: [
        [-16, 2],
        [16, 2],
        [16, 28],
        [-16, 28],
      ].map(([u, v]) => ({ x: x + u, y: y + v })),
    },
    {
      kind: 'track' as const,
      strength: 0.87,
      outline: [
        [-2, 0],
        [2, 0],
        [3, 6],
        [8, 8],
        [7, 15],
        [-7, 16],
        [-6, 7],
        [-2, 5],
      ].map(([u, v]) => ({ x: x + u, y: y + v })),
    },
  ];
}

export const paddocks = [
  [-60, 291, 12, 25],
  [302, 289, 23, 26],
  [361, 290, 24, 24],
  [610, 245, 16, 30],
  [-670, 343, 23, 25],
  [-470, 343, 26, 23],
  [-262, 356, 19, 25],
  [642, 171, 13, 22],
  [-512, 447, 18, 31],
  [-794, 465, 24, 28],
];
export function grassPlots(pens = paddocks): TerrainLayout['areas'] {
  return pens.map(([x, y, w, d]) => ({
    kind: 'meadow',
    outline: [
      { x: x - 1, y: y - 1 },
      { x: x + w + 1, y: y - 1 },
      { x: x + w + 1, y: y + d + 1 },
      { x: x - 1, y: y + d + 1 },
    ],
  }));
}

export const stacks = [
  [-114, 301, 3],
  [15, 312, 2],
  [199, 297, 3],
  [286, 300, 2],
  [394, 300, 3],
  [454, 314, 2],
  [569, 265, 2],
  [658, 256, 3],
  [-251, 414, 3],
  [-211, 457, 2],
  [-206, 299, 2],
  [650, 221, 2],
  [817, 193, 3],
  [834, 246, 2],
  [-623, 221, 3],
  [-654, 316, 2],
  [-701, 429, 3],
  [-467, 408, 2],
  [-526, 517, 3],
  [-626, 486, 2],
  [-578, 524, 3],
  [-813, 366, 3],
  [-785, 432, 2],
  [-850, 522, 3],
  [-401, 292, 2],
  [739, 300, 3],
];
