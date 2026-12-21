import { exchangeBaggage } from '../../src/simulation/passenger-baggage';
import { visitingFleet } from '../../src/simulation/freight-fleet';
import { freightBaggage } from '../../src/simulation/freight-fleet';
import { formThroughTrain } from '../../src/simulation/through-formation';
import { expect, it } from 'vitest';
import { stationKeys } from '../../src/shared/district';
import { levelData } from '../../src/levels/catalog';
import { validateSave } from '../../src/persistence/save';
import { startStation } from '../../src/simulation/district';
import {
  primaryLocomotive,
  stockFleet,
} from '../../src/simulation/station-stock';
import { platformLength } from '../../src/simulation/service-formation';
import {
  lineFor,
  serviceEngine,
  serviceLines,
} from '../../src/simulation/train-services';
import { assembleThrough } from '../../src/simulation/service-stock';
import { passengerStock } from '../../src/simulation/world-fleet';

it.each(stationKeys)(
  'bildet und lädt die örtlichen Verbände in %s',
  (id) => {
    const s = startStation(id, false);
    const plan = levelData(id).stock;
    expect(primaryLocomotive(s)).toBe(plan.primary);
    for (const train of plan.trains) {
      const c = s.consists.find((x) => x.id === train.id)!;
      expect(c.vehicleIds).toEqual(train.units.map((u) => u.id));
      expect(c.path[0].edgeId).toBe(train.position.edge);
      expect(c.movementMode).toBe(train.mode ?? 'shunt');
    }
    const loaded = validateSave(s);
    expect(loaded.vehicles).toEqual(s.vehicles);
    expect(loaded.consists).toEqual(s.consists);
    const length = platformLength(s.network);
    if (id === 'kleinwalde') expect(length).toBe(70);
    else if (id === 'westhafen') expect(length).toBe(250);
    else expect(length).toBeGreaterThan(100);
  },
  30000,
);
it('übernimmt weder Verschleiß noch Ladung aus dem Rangierbestand', () => {
  const s = startStation('falkenried', false);
  s.vehicles['lok-01'].condition = 21;
  s.vehicles['lok-01'].maintained.hours = 17;
  s.vehicles['wagen-04'].condition = 31;
  s.vehicles['wagen-04'].mileage = 300;
  const loco = serviceEngine(s, serviceLines.passenger);
  expect(loco.condition).toBe(98);
  expect(loco.maintained.hours).toBe(0);
  expect(passengerStock(s)['personenwagen-1']).toMatchObject({
    condition: 94,
    mileage: 0,
    cargo: 'Reisende',
  });
});
it('bildet den Hafen-Dg ohne Falkenrieder Startfahrzeuge und schützt vorhandene IDs', () => {
  const s = startStation('westhafen', false);
  expect(s.vehicles['lok-01']).toBeUndefined();
  const ids = assembleThrough(s, 'goods');
  expect(ids).toEqual([
    'g8-02',
    ...Array.from({ length: 6 }, (_, i) => 'dg-wagen-' + (i + 1)),
  ]);
  expect(s.vehicles[ids[0]]).toMatchObject({
    kind: 'locomotive',
    condition: 100,
    destination: 'Westhafen',
  });
  expect(s.vehicles[ids[5]].destination).toBe('Westhafen · G5');
  const original = s.vehicles[ids[0]];
  expect(() => assembleThrough(s, 'goods')).toThrow(/vorhanden/);
  expect(s.vehicles[ids[0]]).toBe(original);
});
it('weist doppelte Startfahrzeuge ab', () => {
  const stock = levelData('kleinwalde').stock;
  expect(() =>
    stockFleet({ ...stock, trains: [...stock.trains, ...stock.trains] }),
  ).toThrow(/Doppelte/);
});

it.each(stationKeys)(
  'erhält Zugreihung und Fahrzeugzustände mit Fahrplan in %s',
  (id) => {
    const s = startStation(id);
    const loaded = validateSave(s);
    expect(loaded.vehicles).toEqual(s.vehicles);
    expect(loaded.consists).toEqual(s.consists);
    const ids = loaded.consists.flatMap((c) => c.vehicleIds);
    expect(new Set(ids).size).toBe(ids.length);
    const p = loaded.consists.find((c) => c.id === 'personenzug');
    if (p && levelData(id).counter) {
      const counter = loaded.consists.find(
        (c) => c.id === 'personenzug-kreuzung',
      )!;
      expect(counter.vehicleIds).toEqual(
        p.vehicleIds.map((id) => id + '-kreuzung'),
      );
      expect(s.vehicles[p.vehicleIds[0]].maintained).not.toBe(
        s.vehicles[counter.vehicleIds[0]].maintained,
      );
    }
  },
  30000,
);

it('leiht fehlende Dienste und Fahrzeuge nicht aus anderen Leveln aus', () => {
  const s = startStation('kleinwalde');
  expect(() => lineFor(s, 'goods')).toThrow(/Keine Linie/);
  expect(() => passengerStock(s)).toThrow(/Keine Personenzuggarnitur/);
  expect(() => freightBaggage(s)).toThrow(/Keine Übergabeflotte/);
  expect(() => assembleThrough(s, 'goods')).toThrow(/Keine Zugbildung/);
});
it('nutzt die örtliche Reihung und Kennungen auch nach dem Laden und bei Folgefahrten', () => {
  const level = levelData('falkenried');
  const stock = level.stock;
  const passenger = stock.passenger!;
  const transfer = stock.transfer!;
  const order = passenger.order.toReversed();
  try {
    level.stock = {
      ...stock,
      lines: {
        ...stock.lines,
        goods: { ...stock.lines.goods!, consistId: 'lokaler-dg' },
      },
      through: {
        ...stock.through,
        goods: {
          ...stock.through.goods!,
          prefix: 'lokal-wagen',
          serial: 70000,
        },
      },
      passenger: { ...passenger, order },
      transfer: {
        ...transfer,
        baggage: { ...transfer.baggage, id: 'lokaler-pw' },
      },
    };
    const s = validateSave(
      JSON.parse(JSON.stringify(startStation('falkenried'))),
    );
    expect(freightBaggage(s).id).toBe('lokaler-pw');
    const p = s.consists.find((c) => c.id === s.passenger!.consistId)!;
    expect(p.vehicleIds.slice(2)).toEqual(order.map((u) => u.id));
    expect(s.goods!.consistId).toBe('lokaler-dg');
    const next = formThroughTrain(s, 'goods', s.goods!);
    expect(next.order.length).toBeGreaterThan(0);
    for (const id of next.order) expect(id).toMatch(/^lokal-wagen-/);
    expect(s.vehicles['lokal-wagen-1'].number).toContain('70001');
  } finally {
    level.stock = stock;
  }
}, 30000);

it('übernimmt örtliche Gepäckwagen, Ausrichtung und Übergabedaten auch im Gegenzug und Spielstand', () => {
  const level = levelData('falkenried');
  const stock = level.stock;
  const passenger = stock.passenger!;
  const transfer = stock.transfer!;
  try {
    level.stock = {
      ...stock,
      passenger: {
        ...passenger,
        baggage: { ...passenger.baggage, id: 'ort-post', facing: 1 },
      },
      transfer: {
        ...transfer,
        prefix: 'ort',
        serial: 82000,
        owner: 'Ortsdienst',
      },
    };
    const s = validateSave(structuredClone(startStation(level.id)));
    const p = s.counterPassenger!;
    const c = s.consists.find((c) => c.id === p.consistId)!;
    const post = s.vehicles['ort-post-kreuzung'];
    expect(post.facing).toBe(1);
    const coach = s.vehicles[c.vehicleIds[2]];
    const before = structuredClone(coach);
    c.vehicleIds.reverse();
    post.load = 0;
    exchangeBaggage(s, p);
    expect(post.load).toBeGreaterThan(0);
    expect(coach).toEqual(before);
    expect(s.vehicles['ort-post'].load).toBe(passenger.baggage.load);
    const guest = visitingFleet(s, [{ classKey: 'g', brakeCab: true }]);
    expect(guest['ort-wagen-1']).toMatchObject({
      number: 'G 82001',
      owner: 'Ortsdienst',
    });
  } finally {
    level.stock = stock;
  }
}, 30000);

it('verwendet ohne zugeordnetes Level keine fremden Bestände', () => {
  const s = startStation('kleinwalde', false);
  delete s.levelId;
  s.network.stations = [];
  expect(() => passengerStock(s)).toThrow(/Stationslevel/);
  expect(() => freightBaggage(s)).toThrow(/Stationslevel/);
  expect(() => assembleThrough(s, 'goods')).toThrow(/Stationslevel/);
  expect(() => lineFor(s, 'goods')).toThrow(/Keine Linie/);
});
