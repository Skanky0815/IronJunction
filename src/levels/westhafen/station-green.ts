import { trees, groups } from './green';
import { ease } from './relief';
import type { Layout } from '../scenery';
import type { Point } from '../../shared/types';
import type { TerrainLayout } from '../../rendering/terrain/terrain-weights';
import { stationTerrace } from '../terrace';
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

export function stationGreen(ctx: Layout) {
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
    (ctx.network.nodes.cleaningToe.point.y + ctx.network.nodes.p2e.point.y) / 2;
  const height = (p: Point) => level.height + 0.012 + ridge(p, axis);
  const spots = trees.map(([x, offset]) => verge(x, offset, axis));
  ctx.meadow(bounds, height, spots, margins(axis), [], 1, 0, true);
  ctx.items.push({
    kind: 'grove',
    trees: spots.map((p, i) => ({
      p,
      index: trees[i][2],
      size: trees[i][3],
      z: height(p),
    })),
  });
  ctx.items.push({ kind: 'shrubs', group: shrubGroup(axis, height) });
}
function shrubGroup(axis: number, height: (p: Point) => number) {
  return {
    origin: { x: 530, y: axis },
    sites: shrubs.map(({ x, offset, kind }) => {
      const p = verge(x, offset, axis);
      return { ...p, kind, z: height(p) - 0.08 };
    }),
  };
}
