import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { nearest, sample } from '../../src/simulation/geometry';
import {
  mapSlips,
  slipFootprint,
  slipSwitchIds,
  slipToWorld,
} from '../../src/rendering/tracks/slip/slip-map-frame';
import {
  slipDriveModel,
  slipLanternPlacement,
  slipTongueOutlines,
} from '../../src/rendering/tracks/slip/slip-map-equipment';
import { slipSleeperParts } from '../../src/rendering/tracks/slip/slip-map-parts';
import { networkRailParts } from '../../src/rendering/tracks/track3d/track3d-network';

const network = createWorld().network;
const slip = mapSlips(network)[0];
const axis = (p: { x: number; y: number }) =>
  Math.min(
    ...['g1x', 'g1w', 'bwLead', 'ekwLead', 'ekwSlip'].map((id) => {
      const g = network.edges[id].geometry,
        q = sample(g, nearest(g, p).distance);
      return Math.hypot(q.x - p.x, q.y - p.y);
    }),
  );

describe('EKW Westkopf auf der Karte', () => {
  it('ordnet die Studie den Weichen W15 und W17 an der Kreuzung zu', () => {
    expect(mapSlips(network).filter((m) => m.crossing)).toHaveLength(1);
    expect([slip.s1.id, slip.s2.id]).toEqual(['W15', 'W17']);
    expect(slip.center).toEqual(network.crossings[0].point);
    expect([...slipSwitchIds(network)].sort()).toEqual([
      'W10',
      'W14',
      'W15',
      'W17',
    ]);
  });

  it('legt alle festen Profile an die Gleisachsen der EKW', () => {
    for (const profile of slip.model.profiles)
      for (const p of profile.outline.filter((_, i) => i % 10 === 0))
        expect(axis(slipToWorld(slip, p))).toBeLessThan(0.85);
  });

  it('schneidet nur die Gleise der EKW aus und zeichnet keine Weichenherzstücke für W15 und W17', () => {
    expect(slipFootprint(network, 'ab')).toEqual([]);
    expect(slipFootprint(network, 'ekwSlip')).toEqual([
      [0, network.edges.ekwSlip.geometry.length],
    ]);
    const ids = networkRailParts(network).map((p) => p.id);
    expect(ids).not.toContain('frog:W15');
    expect(ids).not.toContain('frog:W17');
    expect(ids.some((id) => id.startsWith('slip:K01:profile'))).toBe(true);
  });

  it('legt Langschwellen quer über beide Gleise', () => {
    const sleepers = slipSleeperParts(network).filter((s) =>
      s.id.startsWith('slip:K01'),
    );
    expect(sleepers.length).toBeGreaterThan(50);
    for (const s of sleepers) expect(axis(s.origin)).toBeLessThan(5);
  });

  it('bewegt nur die Zungen und hält Antrieb und Laterne ortsfest', () => {
    for (const id of ['W15', 'W17']) {
      const sw = network.switches.find((x) => x.id === id)!;
      const straight = slipTongueOutlines(network, sw, null).outlines;
      const turned = { ...sw, active: sw.branches[1] };
      const curved = slipTongueOutlines(network, turned, null).outlines;
      expect(straight).not.toEqual(curved);
      expect(slipDriveModel(network, sw, null).origin).toEqual(
        slipDriveModel(network, turned, null).origin,
      );
      expect(slipLanternPlacement(network, sw).ground).toEqual(
        slipLanternPlacement(network, turned).ground,
      );
      expect(slipLanternPlacement(network, sw).slip).toBe(true);
    }
  });
});
