import { farmPlots } from './westhafen-farms';
import { createTreeModel } from './trees/tree-templates';
import { outerEdge } from './westhafen-shore';
import type { WorldContext } from './world-view-types';
import type { TerrainLayout } from './terrain/terrain-weights';
import type { Point } from '../shared/types';

const woods = [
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

function woodEdge(a: number, x: number) {
  return 0.82 + 0.12 * Math.sin(a * 3 + x) + 0.1 * Math.cos(a * 5 - x);
}

function clearLane(paths: TerrainLayout['paths'], x: number, y: number) {
  return paths.every(({ points }) =>
    points.slice(1).every((b, i) => {
      const a = points[i],
        dx = b.x - a.x,
        dy = b.y - a.y;
      const t = Math.max(
        0,
        Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)),
      );
      return (x - a.x - t * dx) ** 2 + (y - a.y - t * dy) ** 2 > 16;
    }),
  );
}

export function plantWoods(ctx: WorldContext) {
  const paths = ctx.network.quay ? fieldPaths(ctx.network.quay.start) : [];
  const species = ['oak', 'maple', 'beech', 'birch', 'beech'] as const;
  woods.forEach(([x, y, w, h], i) => {
    const count = Math.min(139, Math.ceil((w * h) / 7.5));
    for (let j = 0; j < count; j++) {
      const a = j * 2.39996 + i;
      const r = Math.sqrt((j + 0.3) / count) * woodEdge(a, x);
      const scale = 0.9 + 0.1 * ((j + 3 * i) % 5);
      const tx = x + w * r * Math.cos(a),
        ty = y + h * r * Math.sin(a);
      if (!clearLane(paths, tx, ty)) continue;
      ctx.layers.scenery.addChild(
        createTreeModel({
          x: tx,
          y: ty,
          yaw: a,
          species: species[(j + i) % species.length],
          scale,
          lod: 'mid',
        }),
      );
    }
  });
}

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
