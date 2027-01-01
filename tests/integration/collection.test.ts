import { expect, it } from 'vitest';
import { operatingRegion } from '../../src/levels/regions';
import { commonPath, stopPartners } from '../../src/levels/regions/routes';
import { validateDefinition } from '../../src/levels/regions/validation';
import { validateSave } from '../../src/persistence/save';
import type { GameState, TransferTrip } from '../../src/shared/types';
import {
  VISIT_ENGINE,
  VISIT_VAN,
  nextStop,
  remainingSetOut,
} from '../../src/simulation/collection-plan';
import {
  collectionReason,
  completeCollection,
} from '../../src/simulation/collection-run';
import { advanceDistrictFreight } from '../../src/simulation/district-freight';
import { plannedLimit } from '../../src/simulation/district-deliveries';
import { stock } from '../../src/simulation/economy-state';
import { applyCommand } from '../../src/simulation/engine';
import { parked } from '../../src/simulation/level-kit';
import { requireNeighbourPortal } from '../../src/simulation/neighbour-connection';
import { offstageAt } from '../../src/simulation/portals';
import { startRegion } from '../../src/simulation/region-start';
import {
  deliverGroup,
  deliveryPath,
  distributionReason,
  outboundLoads,
} from '../../src/simulation/region-transfer';
import { guardVans, transferBook } from '../../src/simulation/transfer-book';
import { wagonNote } from '../../src/simulation/transfer-wagon-note';
import { afterDistrictImports, allVehicles } from '../helpers/collection';

function formation(s: GameState) {
  const rows = transferBook(s);
  const wagon = (id: string) => rows.find((x) => x.id === id)!.ready[0];
  const van = Object.keys(s.vehicles).find((id) => /^dg-.*-0$/.test(id))!;
  return ['streckenlok', van, wagon('lindenau'), wagon('falkenried')];
}

it('erlaubt zwei Wege nach Lindenau, bestimmt den gemeinsamen Weg anhand der Wagen und prüft die Reihung von der Lok aus', () => {
  const s = afterDistrictImports('westhafen');
  const ids = formation(s);
  expect(deliveryPath(s, ids, 'falkenried')).toEqual([
    'falkenried',
    'lindenau',
  ]);
  expect(deliveryPath(s, ids.slice(0, 3), 'rosenburg')).toEqual([
    'rosenburg',
    'lindenau',
  ]);
  expect(distributionReason(s, ids, 'rosenburg')).toMatch(/Laufweg/);
  expect(distributionReason(s, ids, 'falkenried')).toBeNull();
  expect(distributionReason(s, ids.toReversed(), 'falkenried')).toBeNull();
  expect(
    distributionReason(s, [ids[0], ids[1], ids[3], ids[2]], 'falkenried'),
  ).toMatch(/Zugschluss/);
  expect(guardVans(s).local).toHaveLength(4);
  expect(guardVans(s).peak).toBe(4);
  expect(s.transfers.trips).toHaveLength(0);
  allVehicles(s);
});

it('zeigt je Laufweg nur passende abholbereite Gruppen in der Reihung hinter dem Pwg', () => {
  const s = afterDistrictImports('westhafen');
  const routes = transferBook(s).find((row) => row.id === 'lindenau')!.routes;
  expect(routes.map((r) => r.groups.map((g) => g.id))).toEqual([
    ['lindenau', 'rosenburg'],
    ['lindenau', 'falkenried'],
  ]);
  const path = routes[1];
  expect(path.limit).toBeNull();
  const ids = path.groups.flatMap((g) => g.ids);
  expect(new Set(ids).size).toBe(ids.length);
  const [engine, van] = formation(s);
  expect(distributionReason(s, [engine, van, ...ids], 'falkenried')).toBeNull();
  onLine(s, [engine, van, ...ids]);
  const pending = transferBook(s).find((row) => row.id === 'lindenau')!;
  expect(pending.routes.every((r) => !r.groups.length)).toBe(true);
});

it('begrenzt die Vorschläge nach Wagenzahl und Empfangsgleis', () => {
  const r = operatingRegion(startRegion('westhafen'));
  const load = { to: 'lindenau', wagon: { length: 10 } };
  const path = ['falkenried', 'lindenau'];
  expect(
    plannedLimit(r, path, Array(r.distribution.maxWagons + 1).fill(load)),
  ).toMatch(/Güterwagen/);
  expect(
    plannedLimit(r, path, [
      { ...load, wagon: { length: r.distribution.maxLength } },
    ]),
  ).toMatch(/Falkenried/);
});

function onLine(s: GameState, ids: string[]) {
  const c = s.consists.find((c) => c.vehicleIds.includes(ids[0]))!;
  for (const other of s.consists)
    other.vehicleIds = other.vehicleIds.filter((id) => !ids.includes(id));
  c.vehicleIds = ids;
  const portal = requireNeighbourPortal(s.network, 'falkenried', 'outbound');
  Object.assign(c, offstageAt(portal));
  const trip: TransferTrip = {
    id: 'test',
    consistId: c.id,
    locomotiveId: ids[0],
    portalId: portal.id,
    neighbourId: 'falkenried',
    phase: 'departed',
    direction: 'east',
    train: { number: 45003, category: 'Üb' },
    offered: true,
    orderedAt: s.time,
    departedAt: s.time,
    arrivedAt: null,
    returnAt: null,
    waitReason: '',
    formation: {
      key: 'test',
      brakemen: [],
      acceptViolations: false,
      settled: true,
      crewCost: 0,
    },
  };
  s.transfers.trips.push(trip);
  return { trip, c };
}

it('setzt nur die Ortsgruppe aus, liefert das zweite Los erst am Ziel und sammelt die erste Gruppe wieder ein', () => {
  const s = afterDistrictImports('westhafen');
  const ids = formation(s);
  const { trip, c } = onLine(s, ids);
  const note = wagonNote(s, c, 'falkenried');
  expect(note.filter((x) => x.setOut).map((x) => x.vehicleId)).toEqual([
    ids[3],
  ]);
  const onward = s.vehicles[ids[2]].load;
  const serve = () => deliverGroup(s, trip, outboundLoads(s, c.vehicleIds));
  expect(serve()).toMatch(/Falkenried/);
  expect(c.vehicleIds).toEqual(ids.slice(0, 3));
  expect(s.vehicles[ids[2]].load).toBe(onward);
  expect(s.vehicles[ids[3]].load).toBe(0);
  allVehicles(s);
  const calls = trip.calls!;
  s.time = calls[1].arrival;
  expect(serve()).toMatch(/Lindenau/);
  expect(outboundLoads(s, ids)).toHaveLength(0);
  s.time = calls[2].arrival;
  serve();
  expect(c.vehicleIds).toEqual(ids);
  expect(calls[0].parked).toBeUndefined();
  s.time = calls[2].departure;
  expect(serve()).toBeNull();
  allVehicles(s);
});

it('schützt die Durchgangsladung vor Doppelbuchung und falscher Weiterfahrt, auch nach dem Laden', () => {
  const s = afterDistrictImports('falkenried');
  const visit = s.region!.dispatch!.visit!;
  const c = s.consists.find((c) => c.vehicleIds.includes(VISIT_ENGINE))!;
  expect(visit.path).toEqual(['falkenried', 'lindenau']);
  expect(visit.through.length).toBeGreaterThan(0);
  expect(visit.drop.length).toBeGreaterThan(0);
  expect(c.vehicleIds).toEqual([
    VISIT_ENGINE,
    VISIT_VAN,
    ...visit.through,
    ...visit.drop,
  ]);
  expect(remainingSetOut(s, c)).toEqual(visit.drop);
  expect(collectionReason(s, c, 'lindenau')).toMatch(/absetzen/);
  const cut = {
    ...c,
    vehicleIds: c.vehicleIds.filter((id) => !visit.drop.includes(id)),
  };
  expect(remainingSetOut(s, cut)).toEqual([]);
  expect(collectionReason(s, cut, 'westhafen')).toMatch(/Lindenau/);
  expect(collectionReason(s, cut, 'lindenau')).toBeNull();
  expect(
    collectionReason(
      s,
      { ...cut, vehicleIds: cut.vehicleIds.slice(0, -1) },
      'lindenau',
    ),
  ).toMatch(/Durchgang/);
  expect(validateSave(JSON.parse(JSON.stringify(s))).region).toEqual(s.region);
  const bad = structuredClone(s);
  bad.region!.dispatch!.visit!.through.pop();
  expect(() => validateSave(bad)).toThrow();
  s.time += 3600;
  advanceDistrictFreight(s, s);
  expect(s.transfers.trips).toHaveLength(1);
  expect(visit.through.every((id) => s.vehicles[id].load > 0)).toBe(true);
  allVehicles(s);
});

function setOutAtFalkenried(s: GameState, edgeId: string) {
  const visit = s.region!.dispatch!.visit!;
  const trip = s.transfers.trips[0];
  const c = s.consists.find((c) => c.id === trip.consistId)!;
  const peer = nextStop(s)!;
  expect(collectionReason(s, c, peer)).toMatch(/absetzen/);
  s.consists.push(
    parked('ortsgruppe-' + edgeId, [...visit.drop], edgeId, 135, 'Abgestellt'),
  );
  c.vehicleIds = c.vehicleIds.filter((id) => !visit.drop.includes(id));
  expect(collectionReason(s, c, peer)).toBeNull();
  trip.neighbourId = peer;
  trip.phase = 'departed';
  const portal = requireNeighbourPortal(s.network, peer, 'outbound');
  trip.portalId = portal.id;
  Object.assign(c, offstageAt(portal));
  return () => completeCollection(s, c, trip);
}

it('wartet in Lindenau auf die Öffnung und bringt Rundholz mit derselben Lok und demselben Pwg zurück', () => {
  const s = afterDistrictImports('falkenried');
  const visit = s.region!.dispatch!.visit!;
  const trip = s.transfers.trips[0];
  const ids = [...visit.through];
  const goods = s
    .region!.district!.trains.flatMap((t) => t.wagons)
    .filter((w) => ids.includes(w.vehicleId!));
  const item = goods[0].commodity;
  const total = goods
    .filter((w) => w.commodity === item)
    .reduce((sum, w) => sum + w.amount, 0);
  const before = stock(s, 'lindenau', item);
  const logs = stock(s, 'lindenau', 'Rundholz');
  const arrive = setOutAtFalkenried(s, 'g3');
  s.time = 9 * 3600 - 1;
  arrive();
  expect(trip.waitReason).toMatch(/09:00/);
  expect(trip.exchangeUntil).toBeUndefined();
  expect(stock(s, 'lindenau', item)).toBe(before);
  for (const w of goods) {
    expect(w.delivered).toBeUndefined();
    expect(s.vehicles[w.vehicleId!].load).toBe(w.amount);
  }
  s.time++;
  arrive();
  arrive();
  expect(stock(s, 'lindenau', item)).toBeCloseTo(before + total);
  expect(goods.every((w) => w.delivered === s.time)).toBe(true);
  expect(ids.every((id) => !s.vehicles[id].load)).toBe(true);
  expect(trip.exchangeUntil).toBe(
    s.time + operatingRegion(s).distribution.wait,
  );
  s.time = trip.exchangeUntil!;
  arrive();
  allVehicles(s);

  const back = validateSave(JSON.parse(JSON.stringify(s)));
  const pickup = back.region!.dispatch!.visit!;
  expect(pickup.returning).toBe(true);
  expect(nextStop(back)).toBe('westhafen');
  expect(back.transfers.trips[0]).toMatchObject({
    neighbourId: 'lindenau',
    locomotiveId: VISIT_ENGINE,
    phase: 'returning',
  });
  const train = back.consists.find(
    (x) => x.id === back.transfers.trips[0].consistId,
  )!;
  expect(train.vehicleIds).toEqual([VISIT_ENGINE, VISIT_VAN, ...pickup.drop]);
  expect(stock(back, 'lindenau', 'Rundholz')).toBeCloseTo(logs - 50);
  expect(
    pickup.drop.reduce((n, id) => n + back.vehicles[id].load, 0),
  ).toBeCloseTo(50);
  for (const id of pickup.drop) {
    expect(back.orders.find((o) => o.vehicleId === id)).toMatchObject({
      from: 'lindenau',
      to: 'saw',
      commodity: 'Rundholz',
      operation: 'unload',
      amount: back.vehicles[id].load,
    });
  }
  back.time = pickup.arrival;
  const home = setOutAtFalkenried(back, 'g2');
  home();
  back.time = back.transfers.trips[0].exchangeUntil!;
  home();
  expect(back.transfers.trips).toHaveLength(0);
  expect(back.region!.dispatch!.visit).toBeUndefined();
  expect(back.region!.dispatch!.available).toBeGreaterThan(back.time);
  const reserve = back.consists.find((x) =>
    x.vehicleIds.includes(VISIT_ENGINE),
  )!;
  expect(reserve.vehicleIds).toEqual([VISIT_ENGINE, VISIT_VAN]);
  expect(reserve.offstage).toBe(
    requireNeighbourPortal(back.network, 'westhafen', 'inbound').id,
  );
  expect(stock(back, 'lindenau', 'Rundholz')).toBeCloseTo(logs - 50);
  allVehicles(validateSave(JSON.parse(JSON.stringify(back))));
});

it('meldet Dringlichkeit an den Verteiler und überlässt ihm die Zugbildung', () => {
  const s = startRegion('falkenried');
  applyCommand(s, { type: 'expediteCollection' });
  expect(s.region!.dispatch!.urgent).toBe(true);
  expect(s.transfers.trips).toHaveLength(0);
  s.time += 1;
  advanceDistrictFreight(s, s);
  expect(s.transfers.trips).toHaveLength(1);
  expect(s.region!.dispatch!.urgent).toBeUndefined();
  expect(startRegion('kleinwalde').region!.dispatch).toBeUndefined();
});

it('ermittelt gemeinsame Wege und Gegenstellen auch in einem anderen Bezirk', () => {
  const d = {
    ...operatingRegion(startRegion('westhafen')).distribution,
    hub: 'hafen',
    paths: { tal: ['tal'], berg: ['berg'], see: ['tal', 'see'] },
    alternatives: [['berg', 'see']],
  };
  expect(commonPath(d, ['see', 'berg'])).toEqual(['berg', 'see']);
  expect(commonPath(d, ['tal', 'berg'])).toBeUndefined();
  expect(stopPartners(d, 'berg')).toEqual(['hafen', 'see']);
  const invalid = structuredClone(operatingRegion(startRegion('westhafen')));
  invalid.distribution.alternatives = [
    ['falkenried', 'lindenau'],
    ['falkenried', 'lindenau'],
  ];
  expect(() => validateDefinition(invalid)).toThrow(/Ausweichweg/);
});
