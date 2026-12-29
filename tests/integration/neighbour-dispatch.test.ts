import { expect, it } from 'vitest';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import { createWorld } from '../../src/simulation/world';
import { startStation } from '../../src/simulation/district';
import { tickNeighbourStock } from '../../src/simulation/neighbour-wagon-requests';
import {
  readyStock,
  stockTransferReason,
} from '../../src/simulation/neighbour-stock-dispatch';
import { watchNeighbourStock } from '../../src/simulation/neighbour-stock-notice';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { freightYardTrack } from '../../src/simulation/neighbour-yard';
import type { GameState, WagonNeed } from '../../src/shared/types';

const NM = 'reserve-westhafen-60201';
const SSML = 'reserve-westhafen-60202';
const OMK = 'reserve-westhafen-60203';

function morning() {
  const s = createWorld();
  s.time = 10 * 3600;
  return s;
}

function prepare(s: GameState, checks = 40) {
  for (let i = 0; i < checks; i++) {
    tickNeighbourStock(s, 0.05);
    s.time += 5;
  }
}

function report(s: GameState, need: Partial<WagonNeed>) {
  applyCommand(s, {
    type: 'requestNeighbourWagons',
    neighbourId: 'westhafen',
    need: {
      count: 1,
      classKey: 'ssml',
      commodity: 'Schnittholz',
      destination: null,
      loaded: false,
      ...need,
    },
  });
}

function request(s: GameState, wagonIds: string[]) {
  applyCommand(s, {
    type: 'requestStockTransfer',
    neighbourId: 'westhafen',
    wagonIds,
  });
}

it('lässt beladene Wagen ohne Anforderung mit ihrem Auftrag beim Nachbarn stehen', () => {
  const s = morning();
  prepare(s);
  expect(s.freight).toBeUndefined();
  const order = s.orders.find((o) => o.vehicleId === NM);
  expect(order).toMatchObject({ amount: 15, to: 'goodsShed' });
  expect(readyStock(s, 'westhafen')).toContainEqual(
    expect.objectContaining({ destination: 'goodsShed' }),
  );
  const loaded = validateSave(s);
  prepare(loaded);
  expect(loaded.freight).toBeUndefined();
  expect(loaded.orders.filter((o) => o.vehicleId === NM)).toEqual([order]);
});

it.each(['falkenried', 'westhafen'] as const)(
  'schickt in %s in beiden Stellwerksarten keine ungefragte Übergabe',
  (station) => {
    for (const mode of ['manual', 'automatic'] as const) {
      const s = startStation(station);
      s.interlockingMode = mode;
      s.paused = false;
      s.time = 10 * 3600;
      for (let i = 0; i < 600; i++) tick(s);
      expect(s.freight).toBeUndefined();
      expect(s.transfers.trips).toEqual([]);
    }
  },
  30000,
);

it('holt mehrere Wagen gemeinsam und hält das Aufnahmegleis', () => {
  const s = morning();
  prepare(s);
  const vehicles = Object.keys(s.vehicles);
  request(s, [NM, SSML]);
  expect([...s.freight!.stockIds!].sort()).toEqual([NM, SSML]);
  expect(s.freight).toMatchObject({
    collectionOrigin: 'westhafen',
    deliveryOnly: true,
  });
  expect(s.orders.filter((o) => o.vehicleId === NM)).toHaveLength(1);
  const added = Object.values(s.vehicles).filter(
    (v) => !vehicles.includes(v.id) && v.kind === 'wagon',
  );
  expect(added.map((v) => v.id)).toEqual([]);
  const berth = freightYardTrack(s, 'westhafen');
  expect(berth).toBeDefined();
  expect(validateSave(s).freight?.yardTrack).toBe(berth);
  expect(stockTransferReason(s, 'westhafen', [OMK])).toContain(
    'bereits angefordert',
  );
  request(s, [OMK]);
  expect(s.freight!.visit).toBe(1);
  expect(stockTransferReason(s, 'westhafen', [NM])).toContain(
    'Bereitstehende Wagen',
  );
});

it('erfüllt gemeldeten Bedarf erst durch die ausdrückliche Anforderung', () => {
  const s = morning();
  report(s, {});
  const original = structuredClone(s.vehicles[SSML]);
  prepare(s);
  expect(s.freight).toBeUndefined();
  expect(s.transfers.wagonRequests).toHaveLength(1);
  request(s, [SSML]);
  expect(s.freight?.stockIds).toEqual([SSML]);
  expect(s.vehicles[SSML]).toEqual(original);
  expect(s.transfers.wagonRequests).toHaveLength(0);
});

it('hält den Bedarf offen, wenn die Wagenanzahl nicht im Bestand ist', () => {
  const s = morning();
  const fleet = Object.keys(s.vehicles);
  report(s, { count: 2 });
  prepare(s);
  request(s, [SSML]);
  expect(s.transfers.wagonRequests).toHaveLength(1);
  expect(s.freight?.stockIds).toEqual([SSML]);
  expect(fleet.every((id) => s.vehicles[id])).toBe(true);
});

it('nennt den Grund, wenn keine Übergabe möglich ist', () => {
  const s = morning();
  expect(stockTransferReason(s, 'westhafen', [])).toContain('Bereitstehende');
  s.time = 3 * 3600;
  expect(stockTransferReason(s, 'westhafen', [SSML])).toContain('Verladung');
});

it('meldet eine lohnende Übergabe in beiden Stellwerksarten genau einmal', () => {
  for (const mode of ['manual', 'automatic'] as const) {
    const s = morning();
    s.interlockingMode = mode;
    const { model } = wagonClasses.find((c) => c.key === 'omk')!;
    const heard = () =>
      s.events.filter((e) => e.radio?.line?.id === 'stock-worthwhile');
    applyCommand(s, { type: 'buyVehicle', model });
    for (let i = 0; i < 4000; i++) tick(s);
    expect(heard()).toHaveLength(0);
    applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'buyVehicle', model });
    const calls = heard();
    expect(calls).toHaveLength(1);
    expect(calls[0].radio?.targets).toEqual([
      { kind: 'industry', id: 'lindenau' },
    ]);
    expect(s.freight).toBeUndefined();
    expect(validateSave(s)).toEqual(s);
  }
});

it('meldet knappen Platz nur beim Überschreiten der Schwelle', () => {
  const s = morning();
  const crowd = (ids: string[]) =>
    watchNeighbourStock(s, 'westhafen', () => {
      for (const w of s.transfers.parkedWagons)
        if (ids.includes(w.vehicleId)) w.track = 'Z1';
    });
  const calls = () =>
    s.events.filter((e) => e.radio?.line?.id === 'yard-crowded').length;
  for (const id of [NM, SSML, OMK]) s.vehicles[id].length = 25;
  crowd([NM, SSML]);
  expect(calls()).toBe(0);
  crowd([OMK]);
  expect(calls()).toBe(1);
  crowd([OMK]);
  expect(calls()).toBe(1);
});

it('nimmt gekaufte Wagen mit den gewählten Wagen in einem Zug mit', () => {
  const s = morning();
  const { model } = wagonClasses.find((c) => c.key === 'omk')!;
  for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
  for (let i = 0; i < 4000; i++) tick(s);
  const wagonIds = readyStock(s, 'lindenau').map((w) => w.vehicle.id);
  applyCommand(s, {
    type: 'requestStockTransfer',
    neighbourId: 'lindenau',
    wagonIds,
  });
  expect(wagonIds).toHaveLength(3);
  expect(s.freight?.incomingIds).toEqual([
    'kauf-1',
    'kauf-2',
    ...s.freight!.stockIds!,
  ]);
  expect(s.purchases.every((p) => p.visit === 1)).toBe(true);
  expect(validateSave(s)).toEqual(s);
});
