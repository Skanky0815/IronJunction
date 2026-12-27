import { SERVICE_END } from '../../src/simulation/service-day';
import { arrivedNow } from '../helpers/line-arrival';
import { expect, it } from 'vitest';
import { levelData } from '../../src/levels/catalog';
import { stationKeys } from '../../src/shared/district';
import { validateSave } from '../../src/persistence/save';
import { startStation } from '../../src/simulation/district';
import {
  decideSiding,
  overtakeTarget,
  overtakeAwaited,
  overtakingRule,
} from '../../src/simulation/overtaking';
import { configureThrough } from '../../src/simulation/through';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { applyCommand } from '../../src/simulation/engine';
import { runUntil } from '../helpers/scenario';

it.each(stationKeys)(
  'liest nur die Vorrangfolge von %s',
  (id) => {
    const s = startStation(id);
    expect(overtakingRule(s, 'goods')).toEqual(levelData(id).overtaking?.goods);
    expect(overtakeTarget(s, 'express')).toBeNull();
    expect(validateSave(structuredClone(s)).consists).toEqual(s.consists);
  },
  30000,
);

function example() {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  configureThrough(s, 'rapid', true, 1800);
  configureThrough(s, 'express', true, 1800);
  s.rapid!.nextDue = s.time;
  s.express!.nextDue = s.time + 120;
  return s;
}

it('berücksichtigt Reihenfolge, Zeitgrenze, Verfügbarkeit und fehlende Dienste', () => {
  const level = levelData('falkenried');
  const previous = level.overtaking;
  try {
    level.overtaking = {
      rapid: { priority: ['rapid', 'special', 'express'], windowSeconds: 120 },
    };
    const s = example();
    expect(overtakeTarget(s, 'rapid')).toEqual({
      service: 'express',
      visit: 1,
    });
    s.express!.availableAt = s.time + 121;
    expect(overtakeTarget(s, 'rapid')).toBeNull();
    s.express!.availableAt = s.time;
    configureThrough(s, 'special', true, 1800);
    s.special!.nextDue = s.time + 120;
    expect(overtakeTarget(s, 'rapid')?.service).toBe('special');
    s.special!.enabled = false;
    expect(overtakeTarget(s, 'rapid')?.service).toBe('express');
    s.express!.awaitService = 'rapid';
    expect(overtakeTarget(s, 'rapid')).toBeNull();
    s.express!.awaitService = null;
    level.overtaking = undefined;
    expect(overtakeTarget(s, 'rapid')).toBeNull();
  } finally {
    level.overtaking = previous;
  }
});

it('wählt ohne Dg ein erreichbares Gleis und prüft beim Laden dieselbe Vorrangfolge', () => {
  const level = levelData('falkenried');
  const previous = level.overtaking;
  try {
    level.overtaking = { rapid: { priority: ['express'], windowSeconds: 300 } };
    const s = example();
    const t = s.rapid!;
    const c = s.consists.find((c) => c.id === t.consistId)!;
    expect(s.goods).toBeFalsy();
    decideSiding(s, 'rapid', t, c);
    expect(s.network.stations![0].freightTrackIds).toContain(t.siding);
    expect(t.awaitService).toBe('express');
    runUntil(s, (s) => s.rapid!.phase === 'entering', 40000);
    expect(validateSave(structuredClone(s)).rapid?.awaitService).toBe(
      'express',
    );
    level.overtaking = previous;
    expect(() => validateSave(structuredClone(s))).toThrow(
      /Durchgangsfahrplan/,
    );
  } finally {
    level.overtaking = previous;
  }
}, 30000);

it('wartet nach Dienstschluss nur auf eine noch mögliche Überholung', () => {
  const s = example();
  const t = s.rapid!;
  t.awaitService = 'express';
  t.awaitVisit = 1;
  s.time = SERVICE_END - 60;
  s.express!.nextDue = s.time;
  expect(overtakeAwaited(s, t)).toBe(true);
  s.time = SERVICE_END + 60;
  expect(overtakeAwaited(s, t)).toBe(false);
  arrivedNow(s, 'express');
  expect(overtakeAwaited(s, t)).toBe(true);
});
