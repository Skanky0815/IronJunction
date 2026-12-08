import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { locate } from '../../src/simulation/track';
import { HALT_TRACK } from '../../src/simulation/through-routes';
import { validateSave } from '../../src/persistence/save';
import type { GameState, ThroughServiceId } from '../../src/shared/types';
import { runUntil } from '../helpers/scenario';

function station() {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  return s;
}

const consist = (s: GameState, service: ThroughServiceId) =>
  s.consists.find((c) => c.id === s[service]!.consistId)!;

describe('D mit Halt und S ohne Halt', () => {
  it('lässt den D am Bahnsteig halten und danach ausfahren', () => {
    const s = station();
    configureThrough(s, 'express', true, 1800);
    s.express!.nextDue = s.time;
    runUntil(s, (x) => x.express!.phase === 'boarding', 40000);
    const c = consist(s, 'express');
    expect(locate(s.network, c.path, c.head).edgeId).toBe(HALT_TRACK);
    expect(c.speed).toBe(0);
    const departAt = s.express!.departAt;
    expect(departAt).toBeGreaterThan(s.time);
    expect(validateSave(structuredClone(s))).toBeTruthy();
    runUntil(s, (x) => x.express!.phase === 'departing', 4000);
    expect(s.time).toBeGreaterThanOrEqual(departAt);
    runUntil(s, (x) => x.express!.completedVisits === 1, 40000);
    expect(
      s.timetable.entries.find((e) => e.service === 'express')?.departure,
    ).not.toBeNull();
  });

  it('fährt den S mit der S 9 ohne planmäßigen Halt durch', () => {
    const s = station();
    configureThrough(s, 'rapid', true, 1800);
    s.rapid!.nextDue = s.time;
    const phases = new Set<string>();
    runUntil(
      s,
      (x) => {
        phases.add(x.rapid!.phase);
        return x.rapid!.completedVisits === 1;
      },
      40000,
    );
    expect(s.vehicles[s.rapid!.locomotiveId].model).toBe('Preußische S 9');
    expect(phases.has('boarding')).toBe(false);
    expect(phases.has('passing')).toBe(true);
    expect(
      s.events.filter((e) => e.radio?.line?.id === 'wagons-set-down'),
    ).toHaveLength(0);
  });
});
