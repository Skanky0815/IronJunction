import { expect, it } from 'vitest';
import {
  createGame,
  parkShunterInShed,
} from '../../src/simulation/fixed-timetable';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { locate } from '../../src/simulation/track';
import { signalAspect } from '../../src/simulation/signalling';
import { dueNow, grantOffers } from '../helpers/line-arrival';
import type { GameState, ServiceId } from '../../src/shared/types';

const haltAtN = (s: GameState) =>
  s.events.filter((e) => e.message.startsWith('Stehe vor Signal N')).length;

function until(s: GameState, done: () => boolean, limit = 200000) {
  for (let i = 0; i < limit && !done(); i++) {
    grantOffers(s);
    tick(s);
  }
  expect(done()).toBe(true);
}

function onlyGoods() {
  const s = createWorld();
  parkShunterInShed(s);
  applyCommand(s, {
    type: 'throughSchedule',
    service: 'goods',
    enabled: true,
    interval: 1800,
  });
  dueNow(s, 'goods');
  return s;
}

function fromEast(service: ServiceId) {
  const s = service === 'goods' ? onlyGoods() : createGame();
  const c = () => s.consists.find((x) => x.id === s[service]?.consistId);
  const front = () => locate(s.network, c()!.path, c()!.head);
  until(s, () => !!c() && !c()!.offstage && front().edgeId === 'approachEast');
  return { s, c: c()!, front };
}

function clearN(s: GameState) {
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'N' });
  applyCommand(s, { type: 'signal', signalId: 'N', enabled: true });
  expect(signalAspect(s, 'N')).toBe('proceed');
}

it.each(['passenger', 'goods'] as const)(
  'fährt %s bei rechtzeitig gestelltem N ohne Halt und Meldung durch',
  (service) => {
    const { s, c, front } = fromEast(service);
    clearN(s);
    let slowest = Infinity;
    until(s, () => {
      if (front().edgeId === 'east') slowest = Math.min(slowest, c.speed);
      return front().edgeId === 'de';
    });
    expect(slowest).toBeGreaterThan(0);
    expect(haltAtN(s)).toBe(0);
  },
);

it('wartet bei Halt an N, meldet sich einmal und fährt nach Freigabe selbst weiter', () => {
  const { s, c, front } = fromEast('passenger');
  until(s, () => c.speed === 0 && c.status.startsWith('Wartet vor Signal N'));
  for (let i = 0; i < 2000; i++) tick(s);
  expect(c.speed).toBe(0);
  expect(haltAtN(s)).toBe(1);
  clearN(s);
  until(s, () => front().edgeId === 'de', 4000);
  expect(haltAtN(s)).toBe(1);
});

function returningTransfer() {
  const s = createWorld();
  const lok = () => s.consists.find((x) => x.vehicleIds.includes('lok-01'))!;
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'departTransfer',
    consistId: lok().id,
    neighbourId: 'lindenau',
  });
  until(s, () => s.transfers.trips[0]?.phase === 'arrived');
  applyCommand(s, {
    type: 'returnTransfer',
    locomotiveId: 'lok-01',
    wagonIds: [],
  });
  applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
  applyCommand(s, {
    type: 'requestLinePermission',
    lineId: 'east',
    direction: 'inbound',
  });
  const front = () => locate(s.network, lok().path, lok().head);
  until(s, () => !lok().offstage && front().edgeId === 'approachEast');
  return { s, c: lok(), front };
}

it('fährt eine eigene Übergabe bei rechtzeitig gestelltem N ohne Halt durch', () => {
  const { s, c, front } = returningTransfer();
  clearN(s);
  let slowest = Infinity;
  until(s, () => {
    if (front().edgeId === 'east') slowest = Math.min(slowest, c.speed);
    return front().edgeId === 'de';
  });
  expect(slowest).toBeGreaterThan(0);
  expect(haltAtN(s)).toBe(0);
  until(s, () => !s.transfers.trips.length);
  expect(c.status).toBe('Wartet vor Signal F');
});

it('fährt eine eigene Übergabe über gestellte N und F bis ins Bahnhofsgleis', () => {
  const { s, c, front } = returningTransfer();
  clearN(s);
  applyCommand(s, { type: 'lockDetectedRoute', signalId: 'F' });
  for (const signalId of ['SpO', 'F'])
    applyCommand(s, { type: 'signal', signalId, enabled: true });
  let slowest = Infinity;
  until(s, () => {
    if (['east', 'de'].includes(front().edgeId))
      slowest = Math.min(slowest, c.speed);
    return !s.transfers.trips.length;
  });
  expect(slowest).toBeGreaterThan(0);
  expect(s.events.some((e) => e.message.startsWith('Stehe vor Signal'))).toBe(
    false,
  );
  expect(c.status).toBe('Ziel erreicht');
  expect(s.events.at(-1)?.message).toMatch(/^Bin auf .* eingefahren/);
});
