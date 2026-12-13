import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { geometryIssues } from '../../src/simulation/trackwork';
import { routeTo } from '../../src/simulation/track';
import { platformStop } from '../../src/simulation/station-stops';
import { stationForSignal } from '../../src/simulation/interlocking-system';
import { sample } from '../../src/simulation/geometry';

describe('Südliches Bahnsteiggleis', () => {
  it('branches behind the EKW without crossing the platform track or invalid rail geometry', () => {
    const n = createWorld().network;
    expect(geometryIssues(n)).toEqual([]);
    expect(
      n.crossings.flatMap((c) => c.members.map((m) => m.edgeId)).sort(),
    ).toEqual(['ekwLead', 'g1w']);
    expect(n.switches.find((w) => w.id === 'W01')!.branches).toContain('g1w');
    expect(n.switches.find((w) => w.id === 'W12')!.stem).toBe('g1x');
    const lower = sample(n.edges.g0.geometry, 150);
    expect(lower.y).toBeCloseTo(358);
    expect(sample(n.edges.g1.geometry, 150).y).toBeCloseTo(350);
  });

  it.each(['g0', 'g1', 'g2'])(
    'erreicht das Bw von %s und zurück ohne Richtungswechsel',
    (edgeId) => {
      const n = createWorld().network;
      const via = edgeId === 'g2' ? ['ekwLead'] : ['g1x', 'ekwSlip'];
      const path = [edgeId, ...via, 'bwLead'];
      for (const [from, to] of [
        [edgeId, 'bwLead'],
        ['bwLead', edgeId],
      ]) {
        const start = { edgeId: from, distance: 80, direction: -1 as const };
        const route = routeTo(n, start, to, 80, true)!;
        expect(route.legs.map((leg) => leg.edgeId)).toEqual(
          from === edgeId ? path : path.toReversed(),
        );
      }
    },
  );

  it.each(['g0', 'g1'])(
    'has routes and separate main/shunting signal stations at both ends of %s',
    (edgeId) => {
      const n = createWorld().network;
      for (const direction of [1, -1] as const) {
        const start =
          direction === 1
            ? { edgeId: 'west', direction, distance: 170 }
            : { edgeId: 'de', direction, distance: 80 };
        const stop = platformStop(n, direction, edgeId);
        const route = routeTo(n, start, stop.edgeId, stop.distance, true)!;
        expect(route).not.toBeNull();
        expect(route.legs.at(-1)!.edgeId).toBe(edgeId);
        const number = edgeId === 'g0' ? 1 : 2;
        const main = `${direction === 1 ? 'P' : 'Q'}${number}`;
        const ground = `Sp${number}${direction === 1 ? 'o' : 'w'}`;
        expect(stationForSignal(n, main)?.shuntSignalIds).toContain(ground);
        expect(n.signals.find((s) => s.id === main)!.position.edgeId).toBe(
          edgeId,
        );
      }
      expect(new Set(n.signals.map((s) => s.id)).size).toBe(n.signals.length);
      expect(new Set(n.stopMarkers.map((s) => s.id)).size).toBe(
        n.stopMarkers.length,
      );
    },
  );
});
