import { westhafen } from '../../src/simulation/westhafen';
import { previousMilitaryCars } from '../../src/levels/network/through-trains';
import { levelData } from '../../src/levels/catalog';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { dueNow } from '../helpers/line-arrival';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { configureThrough } from '../../src/simulation/through';
import { waitingTrains } from '../../src/simulation/dispatching';
import { SPECIAL_LEAD } from '../../src/simulation/special-trains';
import { locate } from '../../src/simulation/track';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';

function clearWest(seed = 1) {
  const s = createWorld();
  s.seed = seed;
  parkShunterInShed(s);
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
  it('reiht den Sechsachser zwischen ABC4 und Pferdewagen ein', () => {
    const s = clearWest();
    configureThrough(s, 'special', true, 3600);
    const cars = special(s).vehicleIds.map((id) => s.vehicles[id]);
    expect(cars.slice(4, 8).map((v) => v.number.split(' ')[0])).toEqual([
      'ABC4',
      'WL6ü',
      'Gnfwl',
      'Gnfwl',
    ]);
    expect(cars[5]).toMatchObject({
      length: 21.5,
      weight: 56.8,
      cargo: 'Reisende',
      load: 2,
    });
    expect(axlesOf(cars[5]).map((x) => Math.round(x * 100))).toEqual([
      -840, -680, -520, 520, 680, 840,
    ]);
    expect(cars.reduce((sum, c) => sum + c.length, 0)).toBeLessThanOrEqual(210);
    expect(validateSave(structuredClone(s))).toEqual(s);
  });
  it.each(['falkenried', 'westhafen'] as const)(
    'lädt den bisherigen Militärzug in %s',
    (station) => {
      const level = levelData(station);
      const stock = level.stock;
      const plan = { ...stock.through.special!, cars: previousMilitaryCars };
      let s: GameState;
      try {
        level.stock = {
          ...stock,
          through: { ...stock.through, special: plan },
        };
        s = station === 'westhafen' ? westhafen() : clearWest();
        if (station === 'falkenried')
          configureThrough(s, 'special', true, 3600);
      } finally {
        level.stock = stock;
      }
      expect(
        Object.values(s.vehicles).filter((v) => v.cargo.startsWith('Geschütz')),
      ).toHaveLength(5);
      expect(validateSave(structuredClone(s))).toEqual(s);
    },
  );
  it('lässt beim Militärsonderzug keinen Wechsel zur G 8.1 zu', () => {
    const s = clearWest();
    configureThrough(s, 'special', true, 3600);
    applyCommand(s, {
      type: 'assignLocomotive',
      service: 'special',
      model: 'Preußische G 8.1',
    });
    expect(s.vehicles[special(s).vehicleIds[0]].model).toBe('Preußische G 10');
    expect(s.events.at(-1)?.message).toContain('nur mit G 10');
  });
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
    expect(s.events.at(-1)!.message).toMatch(
      /^Ich schicke Msdz 30102 .* Ankunft gegen/,
    );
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
      80000,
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
    dueNow(s, 'goods');
    dueNow(s, 'special');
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
