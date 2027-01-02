import { assignLoad } from '../helpers/freight-orders';
import { gangsBusy, gangsFree } from '../../src/simulation/unload-gangs';
import {
  tickParkedCargo,
  PARKED_CARGO_DELAY,
} from '../../src/simulation/parked-cargo';
import { expect, it } from 'vitest';
import { voiceText } from '../../src/shared/voice-lines';
import { reportCargo } from '../../src/simulation/cargo-radio';
import { kleinwalde } from '../../src/simulation/kleinwalde';
import { parked } from '../../src/simulation/level-kit';
import { loadingZone } from '../../src/simulation/loading-zones';
import { tickKleinwaldeFreight } from '../../src/simulation/kleinwalde-freight';
import { tickEconomy } from '../../src/simulation/economy';
import {
  stock,
  industryState,
  storeState,
} from '../../src/simulation/economy-state';
import { inZone, startCargo, tickCargo } from '../../src/simulation/cargo';
import { sample } from '../../src/simulation/geometry';
import { zoneMarkerPlacements } from '../../src/rendering/zone-markers';
import { insideFill } from '../../src/rendering/tracks/track3d/track3d-station-fill';

it('markiert drei Ladestellen auf Sand und genau einen Bahnsteighalt', () => {
  const { network: n } = kleinwalde();
  expect(
    n.stopMarkers?.filter((m) => m.kind === 'stop' && m.board),
  ).toHaveLength(1);
  expect(insideFill(n, { x: 355, y: 9 })).toBe(true);
  expect(insideFill(n, { x: 308, y: 21 })).toBe(true);
  for (const [site, from, to] of [
    ['loading', 279, 300],
    ['kwCoal', 302, 313],
    ['kwRamp', 320, 350],
  ] as const) {
    const { low, high } = loadingZone(n, site);
    expect(sample(n.edges[site].geometry, low).x).toBeCloseTo(from);
    expect(sample(n.edges[site].geometry, high).x).toBeCloseTo(to);
    expect(zoneMarkerPlacements(n).filter((m) => m.site === site)).toHaveLength(
      2,
    );
  }
});

it('entlädt an Ladestraße und Rampe, übernimmt Rückfracht und lädt Rundholz nur am Holzplatz', () => {
  const s = kleinwalde();
  expect(s.orders.map((o) => o.operation)).toEqual(['unload', 'unload']);
  assignLoad(s, 'wagen-05', 'kwRamp', 'lindenau', 'Getreidesäcke');
  const ids = s.consists[0].vehicleIds.splice(3);
  const wagons = parked('c2', ids, 'kwRamp', 30, 'Bereit');
  s.consists.push(wagons);
  const coal = s.orders.find((o) => o.commodity === 'Kohle')!;
  expect(coal.duration).toBe(15 * 60);
  expect(s.orders.find((o) => o.commodity === 'Stückgut')?.duration).toBe(
    12 * 60,
  );
  expect(s.orders.find((o) => o.commodity === 'Getreidesäcke')?.duration).toBe(
    8 * 60,
  );
  expect(inZone(s, coal)).toBe(false);
  wagons.vehicleIds = ids.slice(0, 2);
  const open = parked('c3', [ids[2]], 'kwCoal', 11, 'Bereit');
  s.consists.push(open);
  expect(startCargo(s, open)).toBe(1);
  expect(startCargo(s, wagons)).toBe(2);
  expect(gangsBusy(s, 'kwCoal')).toBe(1);
  expect(gangsBusy(s, 'kwRamp')).toBe(2);
  reportCargo(s, tickCargo(s, 7200));
  expect(
    s.events.some(
      (e) =>
        e.radio?.speaker === 'fritz-kroll' &&
        e.radio.line?.id === 'cargo-unloaded',
    ),
  ).toBe(true);
  s.time += 7200;
  tickKleinwaldeFreight(s);
  expect(stock(s, 'kwRamp', 'Stückgut')).toBeCloseTo(8);
  expect(stock(s, 'kwCoal', 'Kohle')).toBeCloseTo(10);
  expect(s.vehicles['wagen-05'].cargo).toBe('Getreidesäcke');
  expect(s.vehicles['wagen-03'].orderId).toBeNull();
  expect(s.vehicles['wagen-04'].orderId).toBeNull();
  assignLoad(s, 'wagen-03', 'kwLogs', 'lindenau', 'Rundholz');
  assignLoad(s, 'wagen-04', 'kwRamp', 'lindenau', 'Kartoffeln');
  const logs = s.orders.find((o) => o.commodity === 'Rundholz')!;
  expect(logs.duration).toBe(18 * 60);
  expect(s.orders.find((o) => o.commodity === 'Kartoffeln')?.duration).toBe(
    10 * 60,
  );
  expect(inZone(s, logs)).toBe(false);
  expect(startCargo(s, wagons)).toBe(1);
  reportCargo(s, tickCargo(s, 7200));
  expect(s.vehicles['wagen-04'].cargo).toBe('Kartoffeln');
  const zone = loadingZone(s.network, 'loading');
  open.path = [{ edgeId: 'loading', direction: 1 }];
  open.head = zone.high + 0.1;
  expect(inZone(s, logs)).toBe(false);
  open.head = zone.high - 1;
  expect(gangsFree(s, 'kwLogs')).toBe(1);
  tickParkedCargo(s, 0.05);
  s.time += PARKED_CARGO_DELAY;
  tickParkedCargo(s, 0.05);
  expect(gangsBusy(s, 'kwLogs')).toBe(1);
  expect(gangsFree(s, 'kwLogs')).toBe(0);
  reportCargo(s, tickCargo(s, 7200));
  expect(gangsFree(s, 'kwLogs')).toBe(1);
  expect(stock(s, 'kwLogs', 'Rundholz')).toBeCloseTo(0);
  expect(s.vehicles[ids[2]].load).toBeCloseTo(12);
  for (const [speaker, goods] of [
    ['ida-lenz', 'Kartoffeln'],
    ['hannes-brink', 'Stämme'],
  ] as const) {
    const calls = s.events
      .map((e) => e.radio)
      .filter((r) => r?.speaker === speaker);
    expect(calls.some((r) => r?.line?.id === 'cargo-loading')).toBe(true);
    for (const dialect of ['standard', 'falkenried'] as const) {
      const messages = calls
        .filter((r) => r?.line?.id === 'cargo-loaded')
        .map((r) => voiceText(r?.line, speaker, dialect));
      expect(
        messages.some((m) => m?.includes(goods) && m.includes('Lindenau')),
      ).toBe(true);
    }
  }
});

it('verarbeitet Dorfbedarf und Nachschub unabhängig vom festen Frachtplan', () => {
  const s = kleinwalde();
  const orders = s.economy.transports.map((t) => t.id);
  const coal = storeState(s, 'kwCoal', 'Kohle')!;
  expect(industryState(s, 'kwCoal').recipes[0].status).toBe('shortage');
  coal.amount = 2;
  tickEconomy(s, 3600);
  expect(coal.consumed).toBe(1);
  expect(stock(s, 'kwLogs', 'Rundholz')).toBe(14);
  expect(stock(s, 'kwRamp', 'Kartoffeln')).toBe(9);
  expect(stock(s, 'kwRamp', 'Getreidesäcke')).toBe(9);
  expect(stock(s, 'kwRamp', 'Stückgut')).toBe(0);
  s.time = 15 * 3600;
  tickEconomy(s, 0.05);
  expect(industryState(s, 'kwCoal').recipes[0].status).toBe('closed');
  expect(coal.amount).toBe(1);
  expect(s.economy.transports.map((t) => t.id)).toEqual(orders);
});
