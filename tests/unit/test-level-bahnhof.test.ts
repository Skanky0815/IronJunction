import { describe, expect, it } from 'vitest';
import {
  level,
  STATION_TRACKS,
} from '../../src/test-levels/levels/e2e-bahnhof';
import { networkSubset } from '../../src/test-levels/kit-subset';
import { createWorld } from '../../src/simulation/world';
import { stationPlatform } from '../../src/rendering/platform-model';

describe('Bahnhof', () => {
  it('cuts only the station tracks with their turnouts, signals and boards', () => {
    const { network } = level.build();
    expect(Object.keys(network.edges).toSorted()).toEqual(
      STATION_TRACKS.toSorted(),
    );
    expect(network.switches.map((sw) => sw.id)).toEqual(['W12', 'W13']);
    expect(network.turnouts.map((t) => t.switchId)).toEqual(['W12', 'W13']);
    const boxes = network.interlockings.map((box) => box.id);
    for (const signal of network.signals) {
      expect(STATION_TRACKS).toContain(signal.position.edgeId);
      expect(boxes).toContain(signal.interlockingId);
    }
    for (const box of network.interlockings)
      for (const id of box.switchIds)
        expect(network.switches.some((sw) => sw.id === id)).toBe(true);
  });

  it('keeps the Falkenried platform layout and the waiting passenger train', () => {
    const s = level.build();
    expect(stationPlatform(s.network)).toEqual(
      stationPlatform(createWorld().network),
    );
    expect(s.consists.map((c) => c.id)).toEqual([s.passenger!.consistId]);
    expect(s.counterPassenger).toBeUndefined();
  });

  it('copies edges without changing their geometry', () => {
    const world = createWorld().network;
    const subset = networkSubset(world, STATION_TRACKS);
    for (const id of STATION_TRACKS)
      expect(subset.edges[id].geometry).toEqual(world.edges[id].geometry);
  });
});
