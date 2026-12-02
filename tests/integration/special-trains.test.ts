import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { waitingTrains } from '../../src/simulation/dispatching';
import { SPECIAL_LEAD } from '../../src/simulation/special-trains';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { runCommands, runUntil } from '../helpers/scenario';

function clearWest(seed = 1) {
  const s = createWorld();
  s.seed = seed;
  runCommands(s, [
    { type: 'reverse', consistId: 'c1' },
    { type: 'switch', switchId: 'W07' },
    {
      type: 'move',
      consistId: 'c1',
      edgeId: 'depot',
      distance: s.network.edges.depot.geometry.length - 20,
    },
  ]);
  runUntil(s, (s) => s.consists[0].target === null);
  applyCommand(s, { type: 'releaseRoute', routeId: 'F-c1' });
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

function special(s: GameState) {
  return s.consists.find((c) => c.id === s.special!.consistId)!;
}

function dueTimes(seed: number) {
  const s = clearWest(seed);
  configureThrough(s, 'special', true, 3600);
  const times = [s.special!.nextDue - s.time];
  runUntil(s, (s) => s.special!.completedVisits === 2, 200000);
  times.push(s.special!.nextDue - s.time);
  return times;
}

describe('Sonderzüge', () => {
  it('kündigt den Militärsonderzug mit Vorlauf an und fährt ihn ohne Halt durch', () => {
    const s = clearWest();
    configureThrough(s, 'special', true, 3600);
    const due = s.special!.nextDue;
    expect(due - s.time).toBeGreaterThanOrEqual(1800);
    expect(due - s.time).toBeLessThanOrEqual(5400);
    runUntil(s, (s) => !!special(s).train, 200000);
    expect(due - s.time).toBeGreaterThan(SPECIAL_LEAD - 3);
    expect(due - s.time).toBeLessThanOrEqual(SPECIAL_LEAD);
    expect(special(s).offstage).toBe('east');
    expect(special(s).train).toEqual({ category: 'Msdz', number: 30102 });
    expect(s.events.at(-1)!.message).toContain('angekündigt');
    expect(validateSave(structuredClone(s))).toEqual(s);
    let slowest = Infinity;
    runUntil(
      s,
      (s) => {
        const c = special(s);
        const f = c.offstage ? null : locate(s.network, c.path, c.head);
        if (f && ['de', 'g1', 'west'].includes(f.edgeId))
          slowest = Math.min(slowest, c.speed);
        return s.special!.completedVisits === 1;
      },
      40000,
    );
    expect(slowest).toBeGreaterThan(5);
  });

  it('plant Sonderzüge aus dem Seed reproduzierbar', { timeout: 60000 }, () => {
    expect(dueTimes(3)).toEqual(dueTimes(3));
    expect(dueTimes(3)).not.toEqual(dueTimes(4));
  });

  it('geht in der Zugfolge vor dem Durchgangsgüterzug', () => {
    const s = clearWest();
    configureThrough(s, 'goods', true, 1800);
    configureThrough(s, 'special', true, 3600);
    s.special!.nextDue = s.time;
    expect(waitingTrains(s).map((t) => t.service)).toEqual([
      'special',
      'goods',
    ]);
  });

  it('verdrängt den Dg ins Überholgleis', () => {
    const s = clearWest();
    configureThrough(s, 'goods', true, 1800);
    configureThrough(s, 'special', true, 3600);
    s.special!.nextDue = s.time + 400;
    runUntil(s, (s) => s.goods!.phase === 'overtaking', 40000);
    expect(s.goods!.awaitService).toBe('special');
    expect(validateSave(structuredClone(s))).toEqual(s);
    runUntil(s, (s) => s.goods!.completedVisits === 1, 60000);
    const [dg, msdz] = (['goods', 'special'] as const).map((id) =>
      s.timetable.entries.find((e) => e.service === id)!,
    );
    expect(msdz.departure!).toBeLessThan(dg.departure!);
  });
});
