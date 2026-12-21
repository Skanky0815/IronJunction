import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { rasterizeTerrain } from '../../src/rendering/terrain/terrain-weights';
import {
  plateauHeight,
  yardPlateaus,
  YARD_TOP,
} from '../../src/rendering/terrain/yard-plateaus';
import { bedHeight } from '../../src/rendering/tracks/track3d/track3d-bed-height';
import { accessPaths } from '../../src/rendering/terrain/access-paths';
import { pathCrossings } from '../../src/rendering/terrain/path-crossings';
import { nearestTrack } from '../../src/rendering/terrain/warden-paths';
import { trackHits } from '../../src/rendering/terrain/track-index';
import { expandForests } from '../../src/rendering/vegetation-forest';
import { vegetationFootprint } from '../../src/rendering/vegetation-layout';
import {
  FOREST_TREE_COUNT,
  FOREST_UNDERSTORY_COUNT,
} from '../../src/rendering/tree-study-forest';
import { DEPOT_APRON } from '../../src/levels/falkenried/objects';

const network = createWorld().network;
const p = (x: number, y: number) => ({ x, y });

describe('terrain weights', () => {
  it('keeps the blended weights per pixel within one and lets later shapes win', () => {
    const w = rasterizeTerrain({
      bounds: { left: 0, top: 0, right: 20, bottom: 20 },
      metersPerPixel: 1,
      blur: 1,
      areas: [
        { kind: 'field', outline: [p(0, 0), p(20, 0), p(20, 20), p(0, 20)] },
      ],
      spots: [{ kind: 'coal', x: 10, y: 10, radius: 4 }],
      paths: [],
    });
    const [layer] = w.layers;
    for (let i = 0; i < w.width * w.height; i++)
      expect(
        layer[i * 4] + layer[i * 4 + 1] + layer[i * 4 + 2] + layer[i * 4 + 3],
      ).toBeLessThanOrEqual(256);
    const centre = (10 * w.width + 10) * 4;
    expect(layer[centre + 3]).toBeGreaterThan(200);
    expect(layer[centre]).toBeLessThan(50);
  });
});

describe('yard plateaus', () => {
  it('raises the Bw to just below the sleeper tops and returns to the ground outside', () => {
    const apron = DEPOT_APRON[0];
    const inside = p(apron.x + 10, apron.y + 10);
    expect(yardPlateaus(network)).toHaveLength(3);
    expect(plateauHeight(network, inside)).toBeCloseTo(YARD_TOP);
    expect(bedHeight(network, inside)).toBeGreaterThanOrEqual(YARD_TOP);
    expect(YARD_TOP).toBeLessThan(0.35);
    expect(plateauHeight(network, p(apron.x - 200, apron.y))).toBe(0);
  });
});

describe('access paths', () => {
  it('reaches every interlocking without footpaths crossing tracks next to the box', () => {
    const paths = accessPaths(network);
    expect(paths.filter((path) => path.width === 2)).toHaveLength(
      network.interlockings.length,
    );
    for (const path of paths.filter((a) => a.width === 2)) {
      const end = path.points[path.points.length - 1];
      expect(nearestTrack(network, end).gap).toBeGreaterThan(3);
    }
  });

  it('keeps warden paths outside the wire lane and lays planks at every crossing', () => {
    for (const path of accessPaths(network).filter((a) => a.points.length > 2))
      for (const q of path.points.slice(1, -1))
        expect(nearestTrack(network, q).gap).toBeGreaterThan(4);
    const hits = accessPaths(network).reduce(
      (sum, path) =>
        sum +
        path.points
          .slice(1)
          .reduce(
            (n, b, i) => n + trackHits(network, path.points[i], b).length,
            0,
          ),
      0,
    );
    const crossings = pathCrossings(network);
    expect(crossings).toHaveLength(hits + 1);
    expect(crossings).toContainEqual(
      expect.objectContaining({ x: 1160, width: 12 }),
    );
  });
});

describe('forest expansion', () => {
  it('replaces each forest group by its individual trees and shrubs', () => {
    const site = {
      kind: 'forest' as const,
      x: 100,
      y: 200,
      scale: 1,
      pose: 3,
      bounds: vegetationFootprint('forest', 100, 200, 1),
    };
    const trees = expandForests([site]);
    expect(trees).toHaveLength(FOREST_TREE_COUNT + FOREST_UNDERSTORY_COUNT);
    expect(trees.every((t) => t.kind !== 'forest' && t.woodland)).toBe(true);
    expect(trees.every((t) => Math.hypot(t.x - 100, t.y - 200) < 12)).toBe(
      true,
    );
  });
});
