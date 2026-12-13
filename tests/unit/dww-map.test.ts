import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { nearest, sample } from '../../src/simulation/geometry';
import {
  mapSlips,
  slipFootprint,
  slipToWorld,
} from '../../src/rendering/tracks/slip/slip-map-frame';
import {
  slipLanternPlacement,
  slipTongueOutlines,
} from '../../src/rendering/tracks/slip/slip-map-equipment';
import { networkRailParts } from '../../src/rendering/tracks/track3d/track3d-network';

const network = createWorld().network;
const dww = mapSlips(network).find((m) => !m.crossing)!;
const axis = (p: { x: number; y: number }) =>
  Math.min(
    ...[
      'bwLead',
      'dwwMid',
      'shed',
      'shedLead',
      'shedTwo',
      'coalLead',
      'coal',
    ].map((id) => {
      const g = network.edges[id].geometry,
        q = sample(g, nearest(g, p).distance);
      return Math.hypot(q.x - p.x, q.y - p.y);
    }),
  );

describe('Dreiwegweiche im Bw', () => {
  it('zeichnet W10 und W14 gemeinsam als Dreiwegweiche', () => {
    expect([dww.s1.id, dww.s2.id]).toEqual(['W10', 'W14']);
    expect(dww.model.variant).toBe('dww');
    expect(dww.s1.hand && dww.s2.hand).toBe(true);
  });

  it('legt alle Profile auf die Gleisachsen des Bw', () => {
    for (const profile of dww.model.profiles)
      for (const p of profile.outline.filter((_, i) => i % 10 === 0))
        expect(axis(slipToWorld(dww, p))).toBeLessThan(0.85);
  });

  it('ersetzt die Kantenschienen im Weichenbereich und zeichnet keine Einzelherzstücke', () => {
    expect(slipFootprint(network, 'dwwMid')).toEqual([
      [0, network.edges.dwwMid.geometry.length],
    ]);
    const ids = networkRailParts(network).map((p) => p.id);
    expect(ids).not.toContain('frog:W10');
    expect(ids).not.toContain('frog:W14');
    expect(ids.some((id) => id.startsWith('slip:dww:W10:profile'))).toBe(true);
  });

  it('stellt jede Hälfte für sich um und hält Laterne und Handhebel ortsfest', () => {
    for (const id of ['W10', 'W14']) {
      const sw = network.switches.find((x) => x.id === id)!,
        turned = {
          ...sw,
          active: sw.branches[sw.active === sw.branches[0] ? 1 : 0],
        };
      expect(slipTongueOutlines(network, sw, null).outlines).not.toEqual(
        slipTongueOutlines(network, turned, null).outlines,
      );
      expect(slipLanternPlacement(network, sw).ground).toEqual(
        slipLanternPlacement(network, turned).ground,
      );
    }
  });
});

it('führt W21 gerade bis zum Ende von Gleis 4 und rechts zur Kohle', () => {
  const { coalLead, smokebox, coal } = network.edges;
  const incoming = sample(coalLead.geometry, coalLead.geometry.length);
  const end = sample(smokebox.geometry, smokebox.geometry.length);
  expect(end.x).toBeCloseTo(
    incoming.x + smokebox.geometry.length * Math.cos(incoming.angle),
  );
  expect(end.y).toBeCloseTo(
    incoming.y + smokebox.geometry.length * Math.sin(incoming.angle),
  );
  expect(sample(coal.geometry, 15).angle).toBeGreaterThan(incoming.angle);
});
