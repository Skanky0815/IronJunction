import type { BulkLoad } from './cargo-bed';
import { point, type Vec3 } from './modular/assembly';
import { surface } from './platform-primitives';

export const COAL = {
  color: 0x303632,
  material: 'coal',
  pitch: 0.19,
  relief: 0.085,
} as const;
export const GRAVEL = {
  color: 0x818b95,
  material: 'quarryBallast',
  pitch: 0.16,
  relief: 0.064,
} as const;
const materials = {
  coal: COAL,
  gravel: GRAVEL,
  clay: { color: 0x95684e, material: 'bulkClay', pitch: 0.31, relief: 0.048 },
  sand: { color: 0xc0a979, material: 'bulkSand', pitch: 0.36, relief: 0.018 },
  quicklime: {
    color: 0xe6e1d3,
    material: 'bulkQuicklime',
    pitch: 0.35,
    relief: 0.025,
  },
  pulp: { color: 0xc9ac73, material: 'bulkPulp', pitch: 0.26, relief: 0.044 },
  beets: { color: 0x897e53, material: 'bulkBeets', pitch: 0.31, relief: 0.024 },
  ore: { color: 0x57423c, material: 'bulkOre', pitch: 0.21, relief: 0.074 },
  coke: { color: 0x515453, material: 'bulkCoke', pitch: 0.22, relief: 0.085 },
  limestone: {
    color: 0xb7b5a7,
    material: 'bulkLimestone',
    pitch: 0.23,
    relief: 0.078,
  },
} as const;
type Rock = (typeof materials)[BulkLoad];
export const rockOf = (load: BulkLoad) => materials[load];

export function variation(i: number) {
  let n = Math.imul(i + 1, 0x45d9f3b);
  n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export const rockFace = (rock: Rock, points: Vec3[]) =>
  surface(points, rock.color, rock.material);

export function rockMesh(
  rock: Rock,
  width: number,
  depth: number,
  at: (u: number, v: number) => Vec3,
  fill = 1,
) {
  const nx = Math.ceil(width / rock.pitch),
    ny = Math.ceil(depth / rock.pitch);
  const grid = Array.from({ length: nx + 1 }, (_, i) =>
    Array.from({ length: ny + 1 }, (_, j) => {
      const seed = i * 137 + j;
      if (!i || !j || i === nx || j === ny) return at(i / nx, j / ny);
      const u = (i + 0.56 * (variation(seed) - 0.5)) / nx;
      const v = (j + 0.56 * (variation(seed + 777) - 0.5)) / ny;
      const p = at(u, v);
      return point(p.x, p.y, p.z + rock.relief * variation(seed + 207) * fill);
    }),
  );
  return { shapes: facets(rock, grid), grid };
}
function facets(rock: Rock, grid: Vec3[][]) {
  const nx = grid.length - 1,
    ny = grid[0].length - 1;
  const shapes = [];
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < ny; j++) {
      const corners = [
        grid[i][j],
        grid[i + 1][j],
        grid[i + 1][j + 1],
        grid[i][j + 1],
      ];
      if (variation(i * 137 + j) > 0.5) corners.push(corners.shift()!);
      const [a, b, c, d] = corners;
      shapes.push(rockFace(rock, [a, b, c]), rockFace(rock, [a, c, d]));
    }
  return shapes;
}

export function rectangularHeap(
  rock: Rock,
  w: number,
  d: number,
  at: (u: number, v: number) => Vec3,
  base: number,
  fill = 1,
) {
  const { shapes, grid } = rockMesh(rock, w, d, at, fill);
  const edges = [
    grid[0],
    grid.at(-1)!,
    grid.map((row) => row[0]),
    grid.map((row) => row.at(-1)!),
  ];
  for (const edge of edges)
    for (let i = 1; i < edge.length; i++) {
      const a = edge[i - 1],
        b = edge[i];
      shapes.push(
        rockFace(rock, [a, b, point(b.x, b.y, base), point(a.x, a.y, base)]),
      );
    }
  return shapes;
}
