import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { virtualLength } from '../../src/simulation/virtual-line';
import { configurePassenger } from '../../src/simulation/passenger';
import { configureThrough } from '../../src/simulation/through';
import { validateSave } from '../../src/persistence/save';
import { runUntil } from '../helpers/scenario';
import { dueNow } from '../helpers/line-arrival';
import { finishOrders } from '../helpers/cargo';
import { offstageAt, portalById } from '../../src/simulation/portals';
import { trainLabel } from '../../src/simulation/train-numbers';
import { consistLength } from '../../src/simulation/track';

type LineId = 'east' | 'west';

function station(mode: 'automatic' | 'manual' = 'manual') {
  const s = loadingWorld();
  parkShunterInShed(s);
  applyCommand(s, { type: 'interlockingMode', mode });
  return s;
}

const line = (s: GameState, id: LineId) =>
  s.lineBlocks.find((l) => l.id === id)!;
const onLine = (s: GameState, id: LineId, consistId: string) =>
  line(s, id).trains.some((t) => t.consistId === consistId);
const offerCalls = (s: GameState) =>
  s.events.filter((e) => e.radio?.line?.id === 'train-offer');
const ticks = (s: GameState, n: number) => {
  for (let i = 0; i < n; i++) tick(s);
};
const direct = (
  s: GameState,
  lineId: LineId,
  direction: 'inbound' | 'outbound',
) => applyCommand(s, { type: 'requestLinePermission', lineId, direction });

function lindenauPassenger(direction: 'inbound' | 'outbound') {
  const s = station();
  if (direction === 'outbound') direct(s, 'east', 'outbound');
  configurePassenger(s, true, 1800);
  dueNow(s, 'passenger');
  runUntil(s, (s) => line(s, 'east').offers.length > 0, 200);
  return s;
}

function westhafenGoods(direction: 'inbound' | 'outbound') {
  const s = station();
  if (direction === 'outbound') direct(s, 'west', 'outbound');
  configureThrough(s, 'goods', true, 1800);
  s.goods!.direction = 'eastbound';
  const goods = s.consists.find((c) => c.id === s.goods!.consistId)!;
  const portal = portalById(s.network, 'west');
  Object.assign(goods, offstageAt(portal, consistLength(s, goods)));
  dueNow(s, 'goods');
  runUntil(s, (s) => ownOffers(s, 'west', goods.id).length > 0, 200);
  return s;
}

const cases = [
  { name: 'Lindenau', lineId: 'east', make: lindenauPassenger },
  { name: 'Westhafen', lineId: 'west', make: westhafenGoods },
] as const;

const serviceId = (s: GameState, lineId: LineId) =>
  (lineId === 'east' ? s.passenger! : s.goods!).consistId;
const ownOffers = (s: GameState, lineId: LineId, id: string) =>
  line(s, lineId).offers.filter((offer) => offer.consistId === id);

describe('Zugversand mit Blockrichtung im manuellen Stellwerk', () => {
  for (const { name, lineId, make } of cases) {
    it(`${name}: wartet bei falscher Richtung trotz Zustimmung beim Nachbarn`, () => {
      const s = make('outbound');
      const id = serviceId(s, lineId);
      applyCommand(s, { type: 'grantDispatch', consistId: id });
      ticks(s, 200);
      expect(onLine(s, lineId, id)).toBe(false);
      expect(line(s, lineId).direction).toBe('outbound');
      const service = lineId === 'east' ? s.passenger! : s.goods!;
      expect(service.waitReason).toContain('Blockrichtung');
      const loaded = validateSave(JSON.parse(JSON.stringify(s)));
      expect(ownOffers(loaded, lineId, id)).toEqual([
        { consistId: id, granted: true },
      ]);
      direct(loaded, lineId, 'inbound');
      runUntil(loaded, (s) => onLine(s, lineId, id), 200);
      expect(ownOffers(loaded, lineId, id)).toEqual([]);
      ticks(loaded, 200);
      expect(
        line(loaded, lineId).trains.filter((t) => t.consistId === id),
      ).toHaveLength(1);
    });

    it(`${name}: fährt bei passender Richtung direkt nach der Zustimmung`, () => {
      const s = make('inbound');
      const id = serviceId(s, lineId);
      ticks(s, 100);
      expect(onLine(s, lineId, id)).toBe(false);
      applyCommand(s, { type: 'grantDispatch', consistId: id });
      runUntil(s, (s) => onLine(s, lineId, id), 200);
      expect(onLine(s, lineId, id)).toBe(true);
    });
  }

  it('stellt die Richtung bei Gegenzug auf der Strecke nicht um', () => {
    const s = lindenauPassenger('outbound');
    const other = s.consists[1];
    line(s, 'east').trains.push({
      consistId: other.id,
      direction: 'outbound',
      position: 2000,
      speed: 0,
    });
    other.offstage = 'east';
    applyCommand(s, { type: 'grantDispatch', consistId: 'personenzug' });
    direct(s, 'east', 'inbound');
    expect(s.events.at(-1)?.kind).toBe('warning');
    expect(line(s, 'east').direction).toBe('outbound');
    ticks(s, 200);
    expect(onLine(s, 'east', 'personenzug')).toBe(false);
  });

  it('fragt für den nächsten Zug derselben Richtung erneut an', () => {
    const s = lindenauPassenger('inbound');
    applyCommand(s, { type: 'grantDispatch', consistId: 'personenzug' });
    runUntil(s, (s) => onLine(s, 'east', 'personenzug'), 200);
    configureThrough(s, 'goods', true, 1800);
    dueNow(s, 'goods');
    runUntil(s, (s) => line(s, 'east').offers.length > 0, 400);
    expect(line(s, 'east').offers).toEqual([
      { consistId: s.goods!.consistId, granted: false },
    ]);
    expect(offerCalls(s)).toHaveLength(2);
  });

  it('bleibt im automatischen Stellwerk ohne Anfrage und stellt die Richtung selbst', () => {
    const s = station('automatic');
    direct(s, 'east', 'outbound');
    configurePassenger(s, true, 1800);
    dueNow(s, 'passenger');
    runUntil(s, (s) => onLine(s, 'east', 'personenzug'), 200);
    expect(line(s, 'east').direction).toBe('inbound');
    expect(offerCalls(s)).toHaveLength(0);
  });
});

function ownReturn(neighbourId: 'westhafen' | 'lindenau') {
  const s = loadingWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  const lok = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  applyCommand(s, { type: 'departTransfer', consistId: lok.id, neighbourId });
  runUntil(s, (s) => s.transfers.trips[0]?.phase === 'arrived', 200000);
  applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
  applyCommand(s, {
    type: 'returnTransfer',
    locomotiveId: 'lok-01',
    wagonIds: [],
  });
  return s;
}

describe('eigene Rückfahrten und Übergabelok bieten sich an', () => {
  for (const [neighbourId, lineId] of [
    ['westhafen', 'west'],
    ['lindenau', 'east'],
  ] as const)
    it(`Rückfahrt aus ${neighbourId} wartet auf Zustimmung und Blockrichtung`, () => {
      const s = ownReturn(neighbourId);
      const id = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!.id;
      expect(line(s, lineId).direction).toBe('outbound');
      const train = trainLabel(s.transfers.trips[0].train);
      const calls = () =>
        offerCalls(s).filter((e) => e.radio?.line?.vars.train === train);
      ticks(s, 200);
      expect(onLine(s, lineId, id)).toBe(false);
      expect(ownOffers(s, lineId, id)).toEqual([
        { consistId: id, granted: false },
      ]);
      expect(calls()).toHaveLength(1);
      applyCommand(s, { type: 'grantDispatch', consistId: id });
      ticks(s, 200);
      expect(onLine(s, lineId, id)).toBe(false);
      expect(s.transfers.trips[0].waitReason).toContain('Blockrichtung');
      direct(s, lineId, 'inbound');
      runUntil(s, (s) => onLine(s, lineId, id), 200);
      expect(onLine(s, lineId, id)).toBe(true);
      expect(calls()).toHaveLength(1);
    });

  it('bietet die Übergabelok zum Abholen genau einmal an', () => {
    const s = station('automatic');
    applyCommand(s, { type: 'requestFreight' });
    runUntil(s, (s) => s.freight?.phase === 'waiting', 200000);
    const cars = s.consists.find((c) => c.vehicleIds.includes('zug-wagen-1'))!;
    finishOrders(s, cars.vehicleIds);
    applyCommand(s, { type: 'interlockingMode', mode: 'manual' });
    applyCommand(s, { type: 'readyFreight', consistId: cars.id });
    runUntil(s, (s) => line(s, 'east').offers.length > 0, 40000);
    const id = s.freight!.consistId;
    expect(line(s, 'east').offers).toEqual([{ consistId: id, granted: false }]);
    ticks(s, 400);
    expect(onLine(s, 'east', id)).toBe(false);
    expect(offerCalls(s)).toHaveLength(1);
    applyCommand(s, { type: 'grantDispatch', consistId: id });
    ticks(s, 200);
    expect(onLine(s, 'east', id)).toBe(false);
    expect(s.freight!.waitReason).toContain('Blockrichtung');
    direct(s, 'east', 'inbound');
    runUntil(s, (s) => onLine(s, 'east', id), 200);
    expect(offerCalls(s)).toHaveLength(1);
  });
});

it('meldet P 803 erst nach dem Zugschluss zurück und wartet auf die manuelle Erlaubnis', () => {
  const s = station();
  configurePassenger(s, true, 1800);
  const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
  c.train = { category: 'P', number: 803 };
  s.trainNumbers.passenger = 1;
  dueNow(s, 'passenger');
  const east = line(s, 'east');
  east.direction = 'outbound';
  east.accepted.push(c.id);
  east.trains.push({
    consistId: c.id,
    direction: 'outbound',
    position: virtualLength(s, 'east'),
    speed: 0,
  });
  ticks(s, 45);
  expect(east.arrivals).toHaveLength(0);
  expect(east.offers).toHaveLength(0);
  expect(c.train.number).toBe(803);
  runUntil(s, () => east.arrivals.length === 1, 3000);
  expect(east.arrivals[0].label).toBe('P 803');
  expect(east.accepted).toHaveLength(0);
  runUntil(s, () => east.offers.length === 1, 200);
  expect(c.train.number).toBe(804);
  expect(east.trains).toHaveLength(0);
  applyCommand(s, { type: 'grantDispatch', consistId: c.id });
  ticks(s, 100);
  expect(s.passenger!.waitReason).toContain('Blockrichtung');
  direct(s, 'east', 'inbound');
  runUntil(s, (s) => onLine(s, 'east', c.id), 200);
});

it('lässt P 805 aus Westhafen nach Ankunft von S 12 vor einer noch nicht angenommenen Rückfahrt abfahren', () => {
  const s = station();
  configurePassenger(s, true, 1800);
  configureThrough(s, 'rapid', true, 7200);
  const west = line(s, 'west');
  const portal = portalById(s.network, 'west');
  s.trainNumbers.passenger = 2;
  for (const service of ['passenger', 'rapid'] as const) {
    const run = s[service]!;
    run.direction = 'eastbound';
    const c = s.consists.find((x) => x.id === run.consistId)!;
    Object.assign(c, offstageAt(portal, consistLength(s, c)));
    dueNow(s, service);
  }
  const id = s.passenger!.consistId;
  const rapid = s.rapid!.consistId;
  const train = s.consists.find((c) => c.id === rapid)!;
  train.train = { category: 'S', number: 12 };
  west.direction = 'outbound';
  west.trains.push({
    consistId: rapid,
    direction: 'outbound',
    position: virtualLength(s, 'west') + consistLength(s, train),
    speed: 0,
  });
  runUntil(s, () => west.offers.length === 2, 200);
  expect(west.arrivals.some((a) => a.label.includes('12'))).toBe(true);
  expect(s.consists.find((c) => c.id === id)?.train?.number).toBe(805);
  applyCommand(s, { type: 'grantDispatch', consistId: id });
  ticks(s, 60);
  expect(west.trains).toHaveLength(0);
  direct(s, 'west', 'inbound');
  runUntil(s, () => onLine(s, 'west', id), 200);
  expect(onLine(s, 'west', rapid)).toBe(false);
});
