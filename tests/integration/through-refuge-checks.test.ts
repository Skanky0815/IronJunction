import { describe, expect, it, vi } from 'vitest';
import type { GameState } from '../../src/shared/types';
import type { Itinerary } from '../../src/simulation/station-conflicts';
import { createWorld } from '../../src/simulation/world';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { applyCommand } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { chooseThroughSiding } from '../../src/simulation/through-refuge';
import { runUntil } from '../helpers/scenario';
import { consistLength } from '../../src/simulation/track';
import { sidingFits } from '../../src/simulation/overtaking';

const blocking = vi.hoisted(() => ({ edges: [] as string[] }));

vi.mock('../../src/simulation/station-conflicts', async (original) => {
  const real =
    await original<typeof import('../../src/simulation/station-conflicts')>();
  return {
    ...real,
    moveConflict: (s: GameState, c: never, own?: Itinerary) => {
      const stands = (own ?? real.itinerary(s, c))?.moves.flatMap(
        (m) => m.stand,
      );
      if (stands?.some((e) => blocking.edges.includes(e)))
        return { other: c, edges: blocking.edges };
      return real.moveConflict(s, c, own);
    },
  };
});

function approaching() {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const template = s.consists.find((c) => c.id === 'c2')!;
  s.consists = s.consists.filter((c) => !['c2', 'c3'].includes(c.id));
  const park = (edgeId: string, vehicleIds: string[]) =>
    s.consists.push({
      ...structuredClone(template),
      id: `park-${edgeId}`,
      vehicleIds,
      path: [{ edgeId, direction: 1 }],
      head: s.network.edges[edgeId].geometry.length / 2 + 20,
      target: null,
      status: 'Abgestellt',
    });
  park('g1', ['wagen-01', 'wagen-02', 'wagen-03']);
  park('g2', ['wagen-04', 'wagen-05', 'wagen-06']);
  configureThrough(s, 'rapid', true, 1800);
  runUntil(s, (x) => x.rapid!.phase === 'approaching', 40000);
  return s;
}

function decide(s: GameState) {
  const t = s.rapid!;
  t.siding = null;
  const c = s.consists.find((x) => x.id === t.consistId)!;
  chooseThroughSiding(s, 'rapid', t, c);
  return t.siding;
}

describe('Prüfungen der Ausweicheinfahrt', () => {
  it('nimmt das nächste Gleis, wenn das erste zu einer Blockade führen würde', () => {
    const s = approaching();
    expect(decide(structuredClone(s))).toBe('g3');
    blocking.edges = ['g3'];
    expect(decide(structuredClone(s))).toBe('g4');
    blocking.edges = ['g3', 'g4'];
    expect(decide(structuredClone(s))).toBeNull();
    blocking.edges = [];
  });

  it('lässt den Zug vor dem Bahnhof, wenn die freien Gleise zu kurz sind', () => {
    const s = approaching();
    const t = s.rapid!;
    const c = s.consists.find((x) => x.id === t.consistId)!;
    s.vehicles[t.locomotiveId].length += 360 - consistLength(s, c);
    expect(sidingFits(s, 'g3', 360)).toBe(false);
    expect(sidingFits(s, 'g4', 360)).toBe(false);
    expect(decide(s)).toBeNull();
  });

  it('weicht nicht aus, wenn der Einfahrweg fremd reserviert ist', () => {
    const s = approaching();
    const parked = s.consists.find((c) => c.id === 'park-g2')!;
    s.reservations.push({
      released: false,
      mode: 'shunt',
      phase: 'active',
      id: 'test-route',
      consistId: parked.id,
      start: 0,
      headAtStart: 0,
      end: 0,
      sections: ['cd', 'cd2', 'ab', 'ab2'].map((edgeId) => ({
        edgeId,
        legIndex: 0,
        low: 0,
        high: s.network.edges[edgeId].geometry.length,
        releaseAt: 0,
      })),
      switches: [],
      crossings: [],
      signals: [],
      flankSwitches: [],
      flankSignals: [],
    });
    expect(decide(s)).toBeNull();
  });
});
