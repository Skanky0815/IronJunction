import { woodEdge } from '../levels/terrain';

import { createTreeModel } from './trees/tree-templates';

import type { WorldContext } from './world-view-types';
import type { TerrainLayout } from './terrain/terrain-weights';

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

export function plantWoods(
  ctx: WorldContext,
  woods: number[][],
  paths: TerrainLayout['paths'],
) {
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
