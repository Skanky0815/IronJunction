import { expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { stationKeys } from '../../src/shared/district';
import { applyCommand, tick } from '../../src/simulation/engine';
import { startStation } from '../../src/simulation/district';
import { duty } from '../../src/simulation/level-services';
import { departureState } from '../../src/test-levels/levels/e2e-kleinwalde-ausfahrt';
import { guardCalls, type Boarded } from '../../src/ui/sound/guard-calls';

const SECONDS = 1.6 * 3600;
const STEPS_PER_SNAPSHOT = 8;

const coachTrains = (s: GameState) =>
  s.consists.filter(
    (c) =>
      !c.offstage &&
      c.movementMode === 'train' &&
      c.vehicleIds.some((id) => s.vehicles[id].kind === 'coach'),
  );

function record(s: GameState, seconds: number) {
  let boarded: Boarded | undefined;
  const calls: { at: number; x: number; y: number }[] = [];
  const starts: number[] = [];
  const standing = new Set<string>();
  for (const end = s.time + seconds; s.time < end;) {
    for (let i = 0; i < STEPS_PER_SNAPSHOT; i++) tick(s);
    const guard = guardCalls(boarded, s);
    boarded = guard.boarded;
    calls.push(...guard.calls.map(({ x, y }) => ({ at: s.time, x, y })));
    for (const c of coachTrains(s)) {
      if (c.speed > 0 && standing.delete(c.id)) starts.push(s.time);
      if (c.speed === 0) standing.add(c.id);
    }
  }
  return { calls, starts };
}

const automatic = stationKeys.filter((id) => !duty(startStation(id), 'manual'));

it.each(automatic)(
  'pfeift in %s nur kurz vor der Abfahrt eines Personenzugs',
  (id) => {
    const s = startStation(id);
    s.paused = false;
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    const { calls, starts } = record(s, SECONDS);
    expect(calls.length).toBeGreaterThan(0);
    for (const { at } of calls)
      expect(starts.some((t) => t >= at && t - at < 4)).toBe(true);
    expect(new Set(calls.map((c) => JSON.stringify(c))).size).toBe(
      calls.length,
    );
  },
  60000,
);

it('pfeift auch bei der selbst gestellten Ausfahrt aus Kleinwalde', () => {
  const s = departureState();
  const [train] = s.consists;
  s.guideTimes = { arrival: s.time - 60 };
  const { boarded, calls } = guardCalls(undefined, s);
  expect(calls).toEqual([]);
  s.time += 0.05;
  train.target = 100;
  train.signalWait = { signalId: 'P', edgeId: 'platform', distance: 0 };
  const held = guardCalls(boarded, s);
  expect(held.calls).toEqual([]);
  s.time += 0.05;
  delete train.signalWait;
  const free = guardCalls(held.boarded, s);
  expect(free.calls).toHaveLength(1);
  s.time += 0.05;
  expect(guardCalls(free.boarded, s).calls).toEqual([]);
});

it('schweigt nach dem Laden eines anderen Stands', () => {
  const s = startStation(stationKeys[0]);
  const ids = new Set(s.consists.map((c) => c.id));
  const calls = (time: number) => guardCalls({ time, ids }, s).calls;
  expect(calls(s.time - 600)).toEqual([]);
  expect(calls(s.time + 10)).toEqual([]);
});
