import type { Point } from '../shared/types';
import type { WorldContext } from './world-view-types';
import type { TerrainLayout } from './terrain/terrain-weights';
import { stationTerrace } from './westhafen-sites';
import { meadow } from './westhafen-meadow';
import { ease } from './westhafen-relief';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import { point, type Vec3 } from './modular/assembly';
import { leafQuad } from './tree-map-model';
import { shoots, understoryTexture } from './tree-study-understory';
import { treeFoliageTexture } from './tree-study-foliage';
import { taperedBranch } from './tree-study-branches';

type Plant = (
  ctx: WorldContext,
  p: Point,
  i: number,
  z: number,
  size: number,
) => void;
type Shrub = 'hazel' | 'bramble';
const trees = [
  [477, 0.3, 0, 0.62],
  [493, -0.6, 1, 0.46],
  [516, 0.25, 3, 0.54],
  [523, -0.45, 4, 0.52],
  [550, 0.35, 0, 0.68],
  [574, -0.15, 2, 0.61],
  [586, 0.4, 3, 0.44],
];
const groups = [
  [463, 0, 3],
  [474, -0.35, 5],
  [486, 0.65, 2],
  [496, -0.18, 4],
  [514, 0.08, 6],
  [529, -0.5, 2],
  [546, 0.4, 5],
  [559, -0.45, 3],
  [571, 0.6, 4],
  [583, -0.2, 5],
  [592, 0.15, 2],
];
const shrubs = groups.flatMap(([x, offset, count], i) =>
  Array.from({ length: count }, (_, j) => ({
    x: x + 1.48 * j,
    offset: offset + 0.69 * Math.sin(i * 3 + j * 2.35),
    kind: (i + j) % 3 ? ('bramble' as const) : ('hazel' as const),
  })),
);

function verge(x: number, offset: number, axis: number) {
  return { x, y: axis + offset + 0.31 * Math.sin(x * 0.17) };
}

function ridge(p: Point, axis: number) {
  const rise = ease((p.x - 453) / 12) * ease((599 - p.x) / 10);
  const cross = ease((3.75 - Math.abs(p.y - axis)) / 1.85);
  return (
    rise *
    cross *
    (0.42 + 0.06 * Math.sin(p.x * 0.31) + 0.03 * Math.cos(p.y * 1.6))
  );
}

function clump(kind: Shrub) {
  return shoots(kind).flatMap((path, i) => [
    ...taperedBranch(path, kind === 'hazel' ? 0.028 : 0.014, 4),
    ...path.slice(2).flatMap((p, j) => leaves(p, i + j)),
  ]);
}

function leaves(p: Vec3, i: number) {
  const s = 1.28 + 0.18 * Math.cos(i * 1.3);
  return [
    leafQuad(p, point(p.x, p.y, 0.32), s, 0.88, 0.4 * i),
    leafQuad(p, point(-p.y, p.x, 0.15), s, 0.96, i),
    leafQuad(p, point(0.14, 0.08, 1), s, 1, i * 0.7),
  ];
}

function plantShrubs(
  ctx: WorldContext,
  axis: number,
  height: (p: Point) => number,
) {
  for (const kind of ['hazel', 'bramble'] as const) {
    const model = createGpuModel(
      { foliage: understoryTexture(kind) ?? treeFoliageTexture('beech') },
      0,
    );
    const shapes = clump(kind);
    const parts = shrubs
      .filter((s) => s.kind === kind)
      .map(({ x, offset }, i) => {
        const p = verge(x, offset, axis);
        return {
          id: kind + i,
          origin: point(),
          position: point(p.x - 530, p.y - axis, height(p) - 0.08),
          angle: x * 2.39,
          shapes,
        };
      });
    model.setFaces(assemblyFaces(parts));
    model.place(530, axis, 0);
    model.root.position.set(530, axis);
    ctx.layers.scenery.addChild(model.root);
  }
}

function margins(axis: number): TerrainLayout['paths'] {
  const lane = (
    x: number,
    end: number,
    y: number,
    width: number,
    strength: number,
  ) => ({
    kind: 'track' as const,
    points: [
      { x, y },
      { x: end, y },
    ],
    width,
    strength,
  });
  return [
    lane(-120, 600, 5.75, 11, 0.85),
    lane(-120, -15, 23, 20, 0.89),
    lane(-15, 345, 21, 21, 0.78),
    lane(345, 451, 16, 8, 0.81),
    lane(446, 598, 26, 17, 0.92),
    lane(330, 453, 30, 4, 0.54),
    lane(552, 598, axis + 2.86, 1.3, 0.57),
  ];
}

export function drawStationGreen(ctx: WorldContext, plant: Plant) {
  const level = stationTerrace(ctx.network);
  if (!level) return;
  const xs = level.outline.map((p) => p.x),
    ys = level.outline.map((p) => p.y);
  const bounds = {
    left: Math.min(...xs),
    right: Math.max(...xs),
    top: Math.min(...ys),
    bottom: Math.max(...ys),
  };
  const axis =
    (ctx.network.nodes.r1e.point.y + ctx.network.nodes.p2e.point.y) / 2;
  const height = (p: Point) => level.height + 0.012 + ridge(p, axis);
  const spots = trees.map(([x, offset]) => verge(x, offset, axis));
  meadow(ctx, bounds, height, spots, margins(axis), [], 1, 0, true);
  spots.forEach((p, i) => plant(ctx, p, trees[i][2], height(p), trees[i][3]));
  plantShrubs(ctx, axis, height);
}
