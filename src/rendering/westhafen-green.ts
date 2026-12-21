import type { ShrubGroup } from '../levels/scenery';
import type { WorldContext } from './world-view-types';
import { createGpuModel } from './gpu/gpu-model';
import { assemblyFaces } from './modular/mesh';
import { point, type Vec3 } from './modular/assembly';
import { leafQuad } from './tree-map-model';
import { shoots, understoryTexture } from './tree-study-understory';
import { treeFoliageTexture } from './tree-study-foliage';
import { taperedBranch } from './tree-study-branches';

type Shrub = 'hazel' | 'bramble';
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

export function plantShrubs(ctx: WorldContext, { origin, sites }: ShrubGroup) {
  for (const kind of ['hazel', 'bramble'] as const) {
    const model = createGpuModel(
      { foliage: understoryTexture(kind) ?? treeFoliageTexture('beech') },
      0,
    );
    const shapes = clump(kind);
    const parts = sites
      .filter((s) => s.kind === kind)
      .map(({ x, y, z }, i) => {
        return {
          id: kind + i,
          origin: point(),
          position: point(x - origin.x, y - origin.y, z),
          angle: x * 2.39,
          shapes,
        };
      });
    model.setFaces(assemblyFaces(parts));
    model.place(origin.x, origin.y, 0);
    model.root.position.set(origin.x, origin.y);
    ctx.layers.scenery.addChild(model.root);
  }
}
