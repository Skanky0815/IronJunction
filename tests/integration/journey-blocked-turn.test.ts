import { describe, expect, it } from 'vitest';
import type { Consist, GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { journeyPlan } from '../../src/simulation/journey-plan';
import { parked } from '../../src/simulation/level-kit';
import { locate, occupancy } from '../../src/simulation/track';
import { startStation } from '../../src/simulation/district';

const WAGONS_AHEAD = 300;
const WAGONS_BEHIND = 60;

const consist = (s: GameState, id: string) =>
  s.consists.find((c) => c.id === id)!;

function yardWith(...wagonHeads: number[]) {
  const s = startStation('westhafen');
  s.interlockingMode = 'automatic';
  const engine = consist(s, 'hafenlok');
  const wagons = consist(s, 'offene').vehicleIds;
  s.scheduledRuns = [];
  s.consists = [
    { ...engine, path: [{ edgeId: 'g1', direction: 1 }], head: 200 },
    ...wagonHeads.map((head, i) =>
      parked(`wagen-${i}`, [wagons[i]], 'g1', head, 'Abgestellt'),
    ),
  ];
  s.paused = false;
  return s;
}

const plan = (s: GameState, edgeId: string) =>
  journeyPlan(s, consist(s, 'hafenlok'), { edgeId, distance: 150 });

function ranges(s: GameState, id: string) {
  return occupancy(s).filter((o) => o.consistId === id);
}

function overlaps(s: GameState, a: string, b: string) {
  return ranges(s, a).some((x) =>
    ranges(s, b).some(
      (y) => x.edgeId === y.edgeId && x.low < y.high && y.low < x.high,
    ),
  );
}

describe('Wendepunkt hinter stehenden Wagen', () => {
  it('wendet vorn, solange der Weg dorthin frei ist', () => {
    expect(plan(yardWith(), 'g3')).toMatchObject({ reverse: false });
  });

  it.each(['g2', 'g3', 'g4', 'g5'])(
    'weicht nach hinten aus, wenn Wagen vor der Lok stehen: %s',
    (edgeId) => {
      const s = yardWith(WAGONS_AHEAD);
      const free = plan(yardWith(), edgeId)!;
      const blocked = plan(s, edgeId)!;
      expect(free.reverse).toBe(false);
      expect(blocked.reverse).toBe(true);
      expect(blocked.turns.length).toBeGreaterThan(0);
    },
  );

  it('behält den Weg nach vorn, wenn beide Richtungen zugestellt sind', () => {
    const s = yardWith(WAGONS_AHEAD, WAGONS_BEHIND);
    expect(plan(s, 'g3')).toEqual(plan(yardWith(), 'g3'));
  });

  it('weicht einem fahrenden Verband nicht aus', () => {
    const s = yardWith(WAGONS_AHEAD);
    const moving: Partial<Consist> = { speed: 3, target: 400 };
    Object.assign(consist(s, 'wagen-0'), moving);
    expect(plan(s, 'g3')).toMatchObject({ reverse: false });
  });

  it('erreicht das Nachbargleis, ohne die Wagen zu berühren', () => {
    const s = yardWith(WAGONS_AHEAD);
    const before = ranges(s, 'wagen-0');
    applyCommand(s, {
      type: 'driveTo',
      consistId: 'hafenlok',
      edgeId: 'g3',
      distance: 150,
    });
    for (let i = 0; i < 20 * 600 && consist(s, 'hafenlok').journey; i++) {
      tick(s, 0.05);
      expect(overlaps(s, 'hafenlok', 'wagen-0')).toBe(false);
    }
    const c = consist(s, 'hafenlok');
    expect(c.journey).toBeFalsy();
    const front = locate(s.network, c.path, c.head);
    expect(front.edgeId).toBe('g3');
    expect(front.distance).toBeCloseTo(150, 6);
    expect(ranges(s, 'wagen-0')).toEqual(before);
  });
});
