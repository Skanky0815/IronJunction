import type { Container } from '../scene/node';
import type { SceneLayers } from '../world-view-types';
import type { ModelMesh } from './model-engine';
import type { Live } from './three-models';
import type { DetailLevel } from '../modular/shape-detail';
import { detailRanges } from '../gpu/model-detail';

export function frameCost() {
  return {
    track: 0,
    buildings: 0,
    vehicles: 0,
    trees: 0,
    ground: 0,
    shadows: 0,
    other: 0,
  };
}
export type FrameCost = ReturnType<typeof frameCost>;

function category(source: ModelMesh, layers: SceneLayers) {
  for (let node: Container | null = source; node; node = node.parent) {
    if (
      node === layers.rails ||
      node === layers.trackRods ||
      node === layers.trackTongues ||
      node.label === 'track-sleepers' ||
      node.label === 'map-bed'
    )
      return 'track';
    if (node === layers.woodland || node.label.startsWith('scenery:tree:'))
      return 'trees';
    if (node === layers.dynamic) return 'vehicles';
    if (
      node === layers.signalLayer ||
      node === layers.wires ||
      node === layers.wireHighlights
    )
      return 'other';
  }
  return 'buildings';
}

export function recordModel(
  cost: FrameCost,
  source: ModelMesh,
  live: Live,
  level: DetailLevel,
  layers: SceneLayers,
) {
  const { index, drawRange } = live.entry.geometry;
  const count =
    detailRanges.get(drawRange)?.[level] ??
    Math.min(drawRange.count, index!.count - drawRange.start);
  cost[category(source, layers)] += count / 3;
}

export function finishCost(cost: FrameCost | undefined, total: number) {
  if (!cost) return;
  cost.other += total - Object.values(cost).reduce((a, b) => a + b, 0);
  return cost;
}
