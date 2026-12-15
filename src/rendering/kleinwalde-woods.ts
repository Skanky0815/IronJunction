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
function woodlandRandom() {
  let seed = 330;
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function gardener(ctx: WorldContext) {
  const random = woodlandRandom();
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

function woodland(
  ctx: WorldContext,
  { plant, random }: ReturnType<typeof gardener>,
  side: number,
) {
  const g = ctx.network.edges.line.geometry;
  for (let d = 5; d < 880; d += 3.1 + random() * 3.2) {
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
    if (d < 840) backdrop(g, d, side, offset, { plant, random });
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

export function drawWoods(ctx: WorldContext) {
  const group = gardener(ctx);
  for (const side of [-1, 1]) woodland(ctx, group, side);
  for (const x of [115, 161, 188, 211, 233, 260, 271, 296, 329, 369]) {
    group.plant(point(x, -34), false, 'full');
    group.plant(point(x + 2, -32), true);
  }
  fieldMargins(group);
  orchard(group);
  for (let x = 28; x < 146; x += 2 + group.random() * 3)
    group.plant(point(x, -35 + (28 - x) * 0.094), true);
}

const margins = [
  [-84, 46, 141, 16],
  [156, 17, 223, 31],
  [235, 32, 297, 40],
  [310, 41, 421, 33],
  [45, 33, 56, 123],
  [149, 25, 160, 113],
  [229, 39, 219, 117],
  [303, 48, 291, 132],
  [422, 42, 439, 120],
  [159, -46, 215, -53],
  [238, -52, 315, -56],
  [157, -105, 151, -54],
  [232, -130, 239, -62],
  [317, -113, 315, -62],
  [326, -47, 429, -34],
  [425, 5, 439, 27],
  [-76, -71, 21, -36],
];

function fieldMargins({ plant, random }: ReturnType<typeof gardener>) {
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

function orchard({ plant, random }: ReturnType<typeof gardener>) {
  for (const x of [165, 175, 185, 244, 254, 264, 274, 284, 294]) {
    for (const y of [-44, -51]) {
      if (random() < 0.15) continue;
      plant(point(x + random() * 2, y + random() * 2), false, 'full');
    }
  }
}
