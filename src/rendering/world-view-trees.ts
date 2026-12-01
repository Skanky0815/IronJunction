import type { Point } from '../shared/types';
import { sample } from '../simulation/geometry';
import { addForestArtwork } from './forest-art';
import type { ForestPatch } from './forest-art';
import { addTreeArtwork } from './tree-art';
import type { TreeKind } from './tree-art';
import type { WorldContext } from './world-view-types';

const TREE_KINDS = ['oak', 'linden', 'spruce'] as const;
const FALLBACK_CROWN_COLORS = [0x647d52, 0x6e865b, 0x58734d, 0x7d9162];
type TreeSite = { x: number; y: number; r: number; kind: TreeKind };

export function plantWoodland(ctx: WorldContext) {
  const { element, layers, artwork } = ctx;
  const treeObstacles = trackSamplePoints(ctx);
  const forestPatches = addForestArtwork(
    layers.woodland,
    artwork.forests,
    treeObstacles,
    ctx.props.current.state.seed,
  );
  element.dataset.forestSpriteCount = String(forestPatches.length);
  let treeSpriteCount = 0;
  for (let i = 0; i < 3000 && treeSpriteCount < 1200; i++) {
    const x = ctx.random() * 1580 - 40,
      y = ctx.random() * 900 - 30;
    if (!inWoodlandArea(x, y) || blockedByTrack(treeObstacles, x, y)) continue;
    if (underForestCanopy(forestPatches, x, y)) continue;
    const site = { x, y, ...randomTree(ctx.random) };
    if (keptClearOfIndustry(site.x, site.y)) continue;
    if (plantTree(ctx, site)) treeSpriteCount++;
  }
  layers.woodland.sortChildren();
  element.dataset.treeSpriteCount = String(treeSpriteCount);
}

function trackSamplePoints({ network }: WorldContext): Point[] {
  return Object.values(network.edges).flatMap((edge) =>
    Array.from({ length: Math.ceil(edge.geometry.length / 8) + 1 }, (_, i) =>
      sample(edge.geometry, Math.min(edge.geometry.length, i * 8)),
    ),
  );
}

function inWoodlandArea(x: number, y: number) {
  return (
    (y < 180 && x < 650) ||
    (y > 655 && x > 430 && x < 840) ||
    (x > 1420 && y > 300) ||
    (x < 160 && y > 405 && y < 590)
  );
}

function blockedByTrack(obstacles: Point[], x: number, y: number) {
  return obstacles.some((p) => (p.x - x) ** 2 + (p.y - y) ** 2 < 18 ** 2);
}

function underForestCanopy(patches: ForestPatch[], x: number, y: number) {
  return patches.some(
    (patch) =>
      x > patch.left + 4 &&
      x < patch.right - 4 &&
      y > patch.top + 4 &&
      y < patch.bottom - 4,
  );
}

function randomTree(random: () => number) {
  const r = 4 + random() * 8;
  const kind = TREE_KINDS[Math.floor(random() * 3)] as TreeKind;
  return { r, kind };
}

function keptClearOfIndustry(x: number, y: number) {
  return (
    (x > 1140 && Math.abs(y - 590) < 16) ||
    (x > 1510 && x < 1660 && y > 420 && y < 520)
  );
}

function plantTree(ctx: WorldContext, { x, y, r, kind }: TreeSite) {
  const { woodland, terrain } = ctx.layers;
  const scale = 0.8 + (r - 4) / 20;
  if (addTreeArtwork(woodland, ctx.artwork.trees, kind, x, y, scale))
    return true;
  terrain.circle(x + 2, y + 3, r + 1).fill({ color: 0x4b6147, alpha: 0.18 });
  terrain.circle(x, y, r).fill(FALLBACK_CROWN_COLORS[TREE_KINDS.indexOf(kind)]);
  terrain.circle(x - 2, y - 2, r * 0.55).fill({ color: 0xa0ad77, alpha: 0.23 });
  return false;
}
