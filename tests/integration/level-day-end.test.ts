import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { validateSave } from '../../src/persistence/save';
import { freshStation } from '../helpers/stations';
import { applyCommand, tick } from '../../src/simulation/engine';
import { dayEndBlockers, dayEndReason } from '../../src/simulation/day-end';
import { manualService, slotRuns } from '../../src/simulation/operating-runs';
import {
  DAY,
  SERVICE_END,
  SERVICE_START,
} from '../../src/simulation/service-day';
import { turnTable } from '../../src/simulation/turntable';
import { offstageAt, portalById } from '../../src/simulation/portals';
import { consistLength } from '../../src/simulation/track';
import type { GameState } from '../../src/shared/types';

function verify(s: GameState, ids = Object.keys(s.vehicles)) {
  expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(
    [...ids].sort(),
  );
  expect(s.reservations).toEqual([]);
  expect(s.preparedRoutes).toEqual([]);
  expect(dayEndBlockers(s)).toEqual([]);
  const loaded = validateSave(JSON.parse(JSON.stringify(s)));
  expect(loaded.consists).toEqual(s.consists);
  expect(loaded.lineBlocks).toEqual(s.lineBlocks);
  expect(loaded.scheduledRuns).toEqual(s.scheduledRuns);
  expect(loaded.guideTimes).toEqual(s.guideTimes);
}
it.each(stationKeys)(
  'startet %s nach Dienstende und Noträumung mit den örtlichen Streckenblöcken',
  (id) => {
    const s = freshStation(id);
    const blocks = structuredClone(s.lineBlocks);
    const ids = Object.keys(s.vehicles);
    for (const run of slotRuns(s)) {
      run.slot += DAY;
      run.due += DAY;
      run.arrival += DAY;
      run.departure += DAY;
    }
    s.time = SERVICE_END;
    applyCommand(s, { type: 'endDay' });
    expect(s.time).toBe(DAY + SERVICE_START);
    expect(s.lineBlocks).toEqual(blocks);
    verify(s, ids);
    applyCommand(s, { type: 'emergencyClearance' });
    expect(s.time).toBe(2 * DAY + SERVICE_START);
    expect(s.lineBlocks).toEqual(blocks);
    expect(
      s.events.find((e) => e.message.includes('Noträumung'))?.message,
    ).toContain(s.network.stations![0].name);
    verify(s, ids);
  },
);
it('nimmt beim Umlauf die auf dem Bahnsteiggleis abgestellten Reisezugwagen mit', () => {
  const s = freshStation('westhafen');
  s.interlockingMode = 'automatic';
  const r = slotRuns(s).find((t) => t.service === 'passenger' && !t.counter)!;
  const c = s.consists.find((c) => c.id === r.consistId)!;
  const ids = [...c.vehicleIds];
  s.time = r.due;
  s.paused = false;
  for (let i = 0; i < 60000 && r.phase !== 'loop'; i++) tick(s);
  expect(r.phase).toBe('loop');
  expect(r.coachId).toBeTruthy();
  expect(dayEndBlockers(s).length).toBeGreaterThan(0);
  applyCommand(s, { type: 'emergencyClearance' });
  expect(r.coachId).toBeUndefined();
  expect(c.vehicleIds).toEqual(ids);
  expect(c.offstage).toBe(r.entry);
  verify(s);
  const visit = r.visit;
  s.time = r.due;
  for (let i = 0; i < 65000 && r.visit === visit; i++) tick(s);
  expect(r.visit).toBe(visit + 1);
  expect([...c.vehicleIds].sort()).toEqual([...ids].sort());
}, 90000);
it('räumt einen bereitstehenden Gegenzug und lässt die angebotene Dg-Gruppe stehen', () => {
  const s = freshStation('westhafen');
  const r = slotRuns(s).find((t) => t.counter)!;
  const c = s.consists.find((c) => c.id === r.consistId)!;
  delete c.offstage;
  c.path = [{ edgeId: r.track, direction: 1 }];
  c.head = consistLength(s, c) + 20;
  r.phase = 'boarding';
  const dg = slotRuns(s).find((t) => t.service === 'goods')!;
  const group = s.consists.find((c) => c.id === 'offene')!;
  const ids = [...group.vehicleIds];
  dg.coachId = group.id;
  dg.phase = 'pulling';
  applyCommand(s, { type: 'emergencyClearance' });
  expect(c.offstage).toBe(r.exit);
  expect(dg.coachId).toBeUndefined();
  expect(s.consists.find((c) => c.id === group.id)?.vehicleIds).toEqual(ids);
  verify(s);
});
it('sperrt den Tagesabschluss beim Drehen und verriegelt die Bühne über Nacht', () => {
  const s = freshStation('westhafen');
  s.time = SERVICE_END;
  turnTable(s, { stall: 1 });
  expect(dayEndReason(s)).toContain('Drehscheibe');
  applyCommand(s, { type: 'emergencyClearance' });
  expect(s.turntable!.angle).toBe(s.turntable!.target);
  verify(s);
});
it('stellt den zurückgekehrten manuellen Verband mit seinen Wagen zur Einfahrt bereit', () => {
  const s = freshStation('kleinwalde');
  const trip = manualService(s)!;
  const c = s.consists.find((c) => c.id === trip.consistId)!;
  const original = structuredClone(c);
  Object.assign(
    c,
    offstageAt(portalById(s.network, trip.guide.portal), consistLength(s, c)),
  );
  s.time = SERVICE_END;
  applyCommand(s, { type: 'endDay' });
  expect(c.offstage).toBeUndefined();
  expect(c.path).toEqual(original.path);
  expect(c.head).toBe(original.head);
  expect(s.lineBlocks[0].block?.kind).toBe('incoming');
  verify(s);
});

it('wartet bei manueller Zugfahrt und hält bei der Noträumung ohne Versetzen', () => {
  const s = freshStation('kleinwalde');
  const c = s.consists[0];
  const position = { head: c.head, path: structuredClone(c.path) };
  s.time = SERVICE_END;
  c.speed = 2;
  expect(dayEndBlockers(s)).toEqual([manualService(s)!.guide.inbound]);
  applyCommand(s, { type: 'endDay' });
  expect(s.time).toBe(SERVICE_END);
  applyCommand(s, { type: 'emergencyClearance' });
  expect(c).toMatchObject({ ...position, speed: 0 });
  verify(s);
});

it('ordnet späte Netzfahrten auch nach Mitternacht dem Betriebstag ihrer Trasse zu', () => {
  const s = freshStation('westhafen');
  const train = slotRuns(s).find((r) => r.service === 'express')!;
  const next = slotRuns(s).find((r) => r.service === 'goods')!;
  s.scheduledRuns = [train, next];
  Object.assign(train, {
    slot: SERVICE_END - 300,
    due: DAY + 600,
    number: 209,
  });
  Object.assign(next, {
    slot: DAY + SERVICE_START,
    due: DAY + SERVICE_START - 300,
  });
  for (const time of [SERVICE_END, DAY + 60, DAY + 601]) {
    s.time = time;
    expect(dayEndBlockers(s)).toEqual(['D 209 (Start 00:10 Uhr)']);
    applyCommand(s, { type: 'endDay' });
    expect(s.time).toBe(time);
  }
  train.slot += DAY;
  expect(dayEndReason(s)).toBeNull();
});
