import type { Woods } from '../levels/scenery';
import type { TrackGeometry } from '../shared/types';
import { sample } from '../simulation/geometry';
import type { WorldContext } from './world-view-types';
import { forestWidth, profile } from './kleinwalde-cutting';
import { createTreeModel } from './trees/tree-templates';
import { createGpuStaticTemplate } from './gpu/gpu-static-template';
import { assemblyFaces } from './modular/mesh';
import { point } from './modular/assembly';
import type { Vec3 } from './modular/assembly';
import type { TreeLod } from './tree-map-model';
import { leafQuad } from './tree-map-model';
import { shoots, shrubTexture } from './tree-study-understory';
import { taperedBranch } from './tree-study-branches';

function shrub(kind: 'hazel' | 'bramble') {
  const paths = shoots(kind);
  const leaves = paths
    .flatMap((path) => path.slice(2))
    .map((p, i) => {
      const a = 2.4 * i;
      return leafQuad(p, point(Math.cos(a), Math.sin(a), 0.65), 1.25, 0.95, a);
    });
  const shapes = [...paths.flatMap((p) => taperedBranch(p, 0.025)), ...leaves];
  const faces = assemblyFaces([
    { id: kind, origin: point(), position: point(), angle: 0, shapes },
  ]);
  return createGpuStaticTemplate(faces, { foliage: shrubTexture(kind) });
}

const species = ['spruce', 'beech', 'birch', 'oak'] as const;
function woodlandRandom(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function gardener(ctx: WorldContext, seed: number) {
  const random = woodlandRandom(seed);
  const bushes = [shrub('bramble'), shrub('hazel')];
  function plant({ x, y, z }: Vec3, small = false, lod: TreeLod = 'mid') {
    const yaw = random() * 2 * Math.PI;
    if (small) {
      const bush = bushes[Math.floor(random() * 2)](z - 0.05);
      bush.place(x, y, yaw);
      bush.root.position.set(x, y);
      ctx.layers.world.addChild(bush.root);
      return;
    }
    const kind = species[Math.floor(random() * species.length)];
    const scale = 0.95 + 0.4 * random();
    const tree = createTreeModel({
      species: kind,
      x,
      y,
      z: z - 0.15,
      yaw,
      scale,
      lod,
    });
    ctx.layers.world.addChild(tree);
  }
  return { plant, random };
}

function treeStep(random: number, spacing?: number) {
  return spacing && spacing > 0
    ? spacing * (0.66 + random * 0.68)
    : 3.1 + random * 3.2;
}

function woodland(
  g: TrackGeometry,
  length: number,
  { plant, random }: ReturnType<typeof gardener>,
  side: number,
  spacing?: number,
) {
  for (let d = 5; d < length; d += treeStep(random(), spacing)) {
    const p = sample(g, d);
    const offset = (r: number) =>
      point(
        p.x - side * r * Math.sin(p.angle),
        p.y + side * r * Math.cos(p.angle),
      );
    if (d >= 280 && d <= 760) {
      const row = profile(g, d, side);
      if (random() < 0.94) plant(row[4], false, 'full');
      plant(row[3], true);
      if (random() < 0.85) plant(row[5]);
      if (random() < 0.8) plant(row[6], true);
    } else if (d < 215 || d > 270) {
      if (random() < 0.92) plant(offset(14 + random() * 9), false, 'full');
      plant(offset(7 + random() * 5), true);
      if (random() < 0.8) plant(offset(11 + random() * 3));
    }
    if (d < length - 40) backdrop(g, d, side, offset, { plant, random });
  }
}

function backdrop(
  g: TrackGeometry,
  d: number,
  side: number,
  offset: (r: number) => Vec3,
  { plant, random }: ReturnType<typeof gardener>,
) {
  const row = d >= 280 && d <= 760 ? profile(g, d, side) : null;
  const p = sample(g, d);
  const distance = (v: Vec3) => Math.hypot(v.x - p.x, v.y - p.y);
  const width = Math.max(forestWidth(d, side), row ? distance(row[6]) : 0);
  for (let band = 22; band < width; band += 6) {
    const r = band + random() * 5;
    if (Math.abs(d - 242) < 22 && r < 34) continue;
    const pos = offset(r);
    if (row) {
      const start = distance(row[5]),
        end = distance(row[6]);
      if (r < start + 1) continue;
      pos.z = Math.max(0, (end - r) / (end - start)) * row[5].z;
    }
    plant(pos, random() < 0.18);
  }
}

export function drawWoods(ctx: WorldContext, data: Woods) {
  const group = gardener(ctx, data.seed);
  const g = ctx.network.edges[data.track].geometry;
  for (const side of [-1, 1])
    woodland(g, Math.min(data.length, g.length), group, side, data.treeSpacing);
  for (const x of data.row) {
    group.plant(point(x, -34), false, 'full');
    group.plant(point(x + 2, -32), true);
  }
  fieldMargins(group, data.margins);
  orchard(group, data);
  const [start, end, y, slope] = data.hedge;
  for (let x = start; x < end; x += 2 + group.random() * 3)
    group.plant(point(x, y + (start - x) * slope), true);
}
function fieldMargins(
  { plant, random }: ReturnType<typeof gardener>,
  margins: number[][],
) {
  for (const [x, y, a, b] of margins) {
    const length = Math.hypot(a - x, b - y);
    for (let d = 0; d < length; d += 2 + random() * 3) {
      const t = d / length;
      const pos = point(
        x + (a - x) * t + random() * 2 - 1,
        y + (b - y) * t + random() * 2 - 1,
      );
      const tree = random() < 0.28;
      if (tree || random() < 0.72) plant(pos, !tree);
    }
  }
}

function orchard({ plant, random }: ReturnType<typeof gardener>, data: Woods) {
  for (const x of data.orchardX) {
    for (const y of data.orchardY) {
      if (random() < 0.15) continue;
      plant(point(x + random() * 2, y + random() * 2), false, 'full');
    }
  }
}
