import { locomotiveAllowed } from '../../src/simulation/locomotive-classes';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { settleShunter } from '../helpers/uncouple';
import { describe, expect, it } from 'vitest';
import type { Consist, GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';
import { offerFor } from '../../src/simulation/procurement';
import {
  MAINTENANCE,
  maintenanceDue,
  wearFactor,
} from '../../src/simulation/maintenance';
import { WORKSHOP_PLACES, workshopInUse } from '../../src/simulation/workshop';

const T11 = 'Preußische T 11';
const OM = 'Om · Offener Verbandswagen';

function rich() {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 400000 - 25000;
  return s;
}

function buy(s: GameState, model: string) {
  applyCommand(s, { type: 'buyVehicle', model });
  return s.purchases.at(-1)!;
}

function shedConsist(s: GameState, id: string, back: number): Consist {
  const c: Consist = {
    id: `w-${id}`,
    vehicleIds: [id],
    path: [{ edgeId: 'shed', direction: 1 }],
    head: s.network.edges.shed.geometry.length - back,
    target: null,
    speed: 0,
    acceleration: 0,
    status: 'Abgestellt',
    stopReason: 'destination',
    movementMode: 'shunt',
  };
  s.consists.push(c);
  return c;
}

function deliveredLocomotives(s: GameState, count: number) {
  for (let i = 0; i < count; i++) buy(s, T11);
  applyCommand(s, { type: 'requestFreight' });
  const train = s.consists.find((c) => c.id === 'uebergabe')!;
  const ids = s.purchases.map((p) => p.id);
  train.vehicleIds = train.vehicleIds.filter((id) => !ids.includes(id));
  return ids;
}

describe('Fahrzeugbeschaffung', () => {
  it('liefert die badische VI c mit Betriebsnummer und vollen Vorräten', () => {
    const s = rich(),
      model = 'Badische VI c';
    expect(offerFor(model)?.suppliers).toEqual(['baden']);
    const order = buy(s, model);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      number: 'VI c · ' + (7100 + order.serial),
      administration: 'baden',
      length: 12.7,
      weight: 76.2,
      power: 580,
      water: 10000,
      fuel: 4000,
      sand: 200,
      maxSpeed: 90,
    });
    expect(validateSave(s)).toEqual(s);
  });
  it('bucht und liefert die bayerische Gt mit den Vorräten der ersten Serie', () => {
    const s = rich(),
      model = 'Bayerische Gt 2×4/4';
    expect(offerFor(model)).toMatchObject({
      price: 123000,
      upkeep: 61.5,
      suppliers: ['bayern'],
    });
    const order = buy(s, model);
    expect(s.ledger.balance).toBe(277000);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      number: 'Gt 2×4/4 · ' + (7100 + order.serial),
      administration: 'bayern',
      weight: 123.2,
      length: 17.5,
      maxSpeed: 50,
      power: 1080,
      tractiveEffort: 200,
      fuel: 4000,
      water: 11000,
      sand: 200,
      purchaseCost: 123000,
      operatingCost: 61.5,
    });
    const engine = s.vehicles[order.id];
    for (const kind of ['Dg', 'Ng', 'Üb', 'Lz'] as const) {
      expect(locomotiveAllowed(engine, kind)).toBe(true);
    }
    expect(locomotiveAllowed(engine, 'P')).toBe(false);
    expect(validateSave(s)).toEqual(s);
  });
  it('liefert die I TV mit eigener Nummer und sächsischen Vorräten', () => {
    const s = rich(),
      model = 'Sächsische I TV';
    expect(offerFor(model)).toMatchObject({
      price: 59000,
      upkeep: 29.5,
      suppliers: ['sachsen'],
    });
    const order = buy(s, model);
    expect(s.ledger.balance).toBe(341000);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      number: 'I TV · ' + (7100 + order.serial),
      administration: 'sachsen',
      length: 11.62,
      weight: 59,
      water: 5000,
      fuel: 2200,
      sand: 200,
      power: 400,
      maxSpeed: 50,
    });
    expect(validateSave(s)).toEqual(s);
  });
  it('liefert die R 3/3 mit den Vorräten der Rangierlok aus Bayern', () => {
    const s = rich(),
      model = 'Bayerische R 3/3';
    expect(offerFor(model)).toMatchObject({
      price: 47500,
      upkeep: 24,
      suppliers: ['bayern'],
    });
    const order = buy(s, model);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles[order.id]).toMatchObject({
      id: 'kauf-' + order.serial,
      number: 'R 3/3 · ' + (7100 + order.serial),
      model,
      administration: 'bayern',
      length: 9.974,
      weight: 47.6,
      fuel: 1500,
      water: 4500,
      sand: 100,
      power: 315,
      maxSpeed: 45,
    });
    expect(validateSave(s)).toEqual(s);
  });
  it('liefert die D XI mit den Vorräten der Lokalbahnlok aus Bayern', () => {
    const s = rich(),
      model = 'Bayerische D XI';
    expect(offerFor(model)).toMatchObject({
      price: 40000,
      upkeep: 20,
      suppliers: ['bayern'],
    });
    const order = buy(s, model);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      administration: 'bayern',
      length: 9.288,
      weight: 40.2,
      fuel: 1500,
      water: 4300,
      sand: 100,
      power: 235,
      maxSpeed: 45,
    });
    expect(validateSave(s)).toEqual(s);
  });
  it('liefert den Glaskasten mit den Vorräten der Lokalbahnlok aus Bayern', () => {
    const s = rich(),
      model = 'Bayerische PtL 2/2';
    expect(offerFor(model)).toMatchObject({
      price: 22500,
      upkeep: 11.5,
      suppliers: ['bayern'],
    });
    const order = buy(s, model);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      administration: 'bayern',
      length: 7.004,
      weight: 22.7,
      fuel: 600,
      water: 2000,
      sand: 50,
      power: 154,
      maxSpeed: 50,
    });
    expect(validateSave(s)).toEqual(s);
  });
  it('liefert die S 3/6 mit Tender aus Bayern', () => {
    const s = rich();
    const model = 'Bayerische S 3/6';
    expect(offerFor(model)).toMatchObject({
      price: 135000,
      upkeep: 67.5,
      suppliers: ['bayern'],
    });
    const order = buy(s, model);
    expect(s.ledger.balance).toBe(265000);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      kind: 'locomotive',
      length: 21.396,
      administration: 'bayern',
      water: 26200,
      purchaseCost: 135000,
      operatingCost: 67.5,
    });
    expect(validateSave(s)).toEqual(s);
  });

  it('liefert die S 1 der Normalbauart mit Tender aus Preußen', () => {
    const s = rich();
    const model = 'Preußische S 1';
    expect(offerFor(model)).toMatchObject({
      price: 74500,
      upkeep: 37.5,
      suppliers: ['preussen'],
    });
    const order = buy(s, model);
    expect(s.ledger.balance).toBe(325500);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      kind: 'locomotive',
      length: 14.892,
      purchaseCost: 74500,
      operatingCost: 37.5,
    });
    expect(validateSave(s)).toEqual(s);
  });

  it.each([
    ['Preußische T 2 (Glaskasten)', 'preussen', 7.004, 'T 2', 2000],
    ['Preußische S 4', 'preussen', 18.21, 'S 4', 16000],
    ['Preußische P 3.1', 'preussen', 14.892, 'P 3.1', 12000],
    ['Preußische P 2', 'preussen', 14.823, 'P 2', 10500],
    ['Preußische P 3.2', 'preussen', 15.218, 'P 3.2', 10500],
    ['Preußische P 4.1', 'preussen', 16.411, 'P 4.1', 15000],
    ['Preußische P 4.2', 'preussen', 17.611, 'P 4.2', 16000],
    ['Preußische S 5.2', 'preussen', 17.761, 'S 5.2', 16000],
    ['Preußische S 6', 'preussen', 18.35, 'S 6', 21500],
    ['Preußische S 10', 'preussen', 20.75, 'S 10', 31500],
    ['Preußische S 10.1', 'preussen', 21.11, 'S 10.1', 31500],
    ['Preußische S 5.1', 'preussen', 17.65, 'S 5.1', 16000],
    ['Preußische S 3', 'preussen', 16.3, 'S 3', 15000],
    ['Badische P 8', 'baden', 19.035, 'P 8', 21500],
    ['Württembergische T 18', 'wuerttemberg', 14.8, 'T 18', 12000],
    ['Preußische G 12.1', 'preussen', 20.34, 'G 12.1', 21500],
    ['Sächsische XIII H (1917)', 'sachsen', 20.703, 'XIII H', 21000],
    ['Preußische G 12', 'preussen', 18.495, 'G 12', 20000],
    ['Badische G 12', 'baden', 18.475, 'G 12', 20000],
    ['Württembergische G 12', 'wuerttemberg', 18.495, 'G 12', 20000],
    ['Sächsische VIII V1', 'sachsen', 16.792, 'VIII V1', 15000, 146],
    ['Sächsische XII H2', 'sachsen', 18.971, 'XII H2', 16000, 651],
    ['Sächsische XIII H', 'sachsen', 18.795, 'XIII H', 21000],
  ] as const)(
    'liefert %s mit eigenen Betriebsnummern',
    (model, administration, length, short, water, first: number = 7101) => {
      const s = rich();
      expect(offerFor(model)?.suppliers).toEqual([administration]);
      const orders = [buy(s, model), buy(s, model)];
      applyCommand(s, { type: 'requestFreight' });
      const train = s.consists.find((c) => c.id === 'uebergabe')!;
      for (const [i, o] of orders.entries()) {
        expect(train.vehicleIds).toContain(o.id);
        expect(s.vehicles[o.id].length).toBeCloseTo(length, 6);
        expect(s.vehicles[o.id]).toMatchObject({
          model,
          kind: 'locomotive',
          administration,
          water,
          number: short + ' · ' + (first + i),
        });
      }
      expect(validateSave(s)).toEqual(s);
    },
  );
  it('liefert die gekaufte G 10 mit Tender aus Preußen', () => {
    const s = rich();
    const model = 'Preußische G 10';
    expect(offerFor(model)).toMatchObject({
      price: 122000,
      upkeep: 61,
      suppliers: ['preussen'],
    });
    const order = buy(s, model);
    expect(s.ledger.balance).toBe(278000);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.consists.find((c) => c.id === 'uebergabe')?.vehicleIds).toContain(
      order.id,
    );
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      kind: 'locomotive',
      length: 18.912,
      purchaseCost: 122000,
      operatingCost: 61,
    });
    expect(validateSave(s)).toEqual(s);
  });

  it('liefert die gekaufte T 16.1 mit ihren eigenen Betriebsdaten', () => {
    const s = rich();
    const model = 'Preußische T 16.1';
    expect(offerFor(model)).toMatchObject({
      price: 85000,
      suppliers: ['preussen'],
    });
    const order = buy(s, model);
    expect(s.ledger.balance).toBe(315000);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.consists.find((c) => c.id === 'uebergabe')?.vehicleIds).toContain(
      order.id,
    );
    expect(s.vehicles[order.id]).toMatchObject({
      model,
      kind: 'locomotive',
      length: 12.66,
      weight: 84.9,
      power: 787,
      tractiveEffort: 172,
      maxSpeed: 40,
      fuel: 3000,
      water: 8000,
      sand: 200,
      purchaseCost: 85000,
      operatingCost: 42.5,
    });
    expect(validateSave(s)).toEqual(s);
  });

  it('books the price once and delivers the vehicle with the next transfer', () => {
    const s = rich();
    const p = buy(s, OM);
    expect(s.ledger.entries.at(-1)).toMatchObject({
      category: 'Beschaffung',
      amount: -offerFor(OM)!.price,
      ref: `kauf:${p.id}`,
    });
    expect(s.vehicles[p.id]).toBeUndefined();
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'requestFreight' });
    const train = s.consists.find((c) => c.id === 'uebergabe')!;
    expect(train.vehicleIds.at(-1)).toBe(p.id);
    expect(train.offstage).toBeTruthy();
    expect(s.vehicles[p.id].owner).toBe('Rail & Freight');
    expect(p.visit).toBe(1);
    expect(validateSave(validateSave(s))).toEqual(s);
  });

  it('refuses unknown models and missing money and keeps long orders for later transfers', () => {
    const s = loadingWorld();
    applyCommand(s, { type: 'buyVehicle', model: T11 });
    expect(s.purchases).toHaveLength(0);
    expect(s.events.at(-1)?.message).toContain('Kassenbestand');
    applyCommand(s, { type: 'buyVehicle', model: 'Preußische S 10.2' });
    expect(s.events.at(-1)?.message).toContain('nicht angeboten');
    const r = rich();
    for (let i = 0; i < 20; i++) buy(r, OM);
    applyCommand(r, { type: 'requestFreight' });
    expect(r.purchases.filter((p) => p.visit === 1).length).toBeLessThan(20);
    expect(r.purchases.some((p) => p.visit === null)).toBe(true);
    expect(validateSave(r)).toEqual(r);
  });

  it('rejects a save whose purchases were not paid', () => {
    const s = rich();
    buy(s, OM);
    const forged = structuredClone(s);
    forged.ledger.totals.Beschaffung = 0;
    forged.ledger.balance += offerFor(OM)!.price;
    expect(() => validateSave(forged)).toThrow('Fahrzeugbeschaffung');
  });
});

describe('Wartung', () => {
  it('falls due after operating hours, distance or poor condition and triples wear', () => {
    const v = createWorld().vehicles['lok-01'];
    expect(maintenanceDue(v)).toBe(false);
    v.operatingHours = MAINTENANCE.hours;
    expect(maintenanceDue(v)).toBe(true);
    expect(wearFactor(v)).toBe(MAINTENANCE.wear);
    v.operatingHours = 0;
    v.mileage = MAINTENANCE.km;
    expect(maintenanceDue(v)).toBe(true);
    v.mileage = 0;
    v.condition = MAINTENANCE.condition - 1;
    expect(maintenanceDue(v)).toBe(true);
  });

  it('runs a longer workshop service that resets the counters and charges the fee', () => {
    const s = createWorld();
    const c = s.consists[0],
      v = s.vehicles['lok-01'];
    c.path = [{ edgeId: 'shed', direction: 1 }];
    c.head = s.network.edges.shed.geometry.length - 20;
    v.mileage = 90;
    v.smokeboxKg = 2.5;
    v.operatingHours = 5;
    applyCommand(s, { type: 'service', consistId: c.id, kind: 'repair' });
    expect(c.service).toMatchObject({
      maintenance: true,
      remaining: MAINTENANCE.duration,
    });
    expect(s.ledger.entries.at(-1)!.text).toContain('Wartung');
    expect(validateSave(s)).toEqual(s);
    for (let i = 0; i < (MAINTENANCE.duration + 1) * 20; i++) tick(s);
    expect(c.service).toBeUndefined();
    expect(v.maintained).toEqual({ hours: 5, mileage: 90 });
    expect(v.smokeboxKg).toBe(2.5);
    expect(
      s.events.filter((e) => e.radio?.line?.id === 'service-repair'),
    ).toMatchObject([
      {
        kind: 'success',
        radio: { role: 'driver', line: { vars: { maintenance: '1' } } },
      },
    ]);
    expect(maintenanceDue(v)).toBe(false);
  });
});

describe('Werkstatt', () => {
  it('serves two locomotives at once, queues the third and starts it when a place frees', () => {
    const s = rich();
    const c1 = s.consists[0];
    c1.path = [{ edgeId: 'shed', direction: 1 }];
    c1.head = s.network.edges.shed.geometry.length - 2;
    const [a, b] = deliveredLocomotives(s, 2);
    const second = shedConsist(s, a, 14);
    const third = shedConsist(s, b, 30);
    for (const c of [c1, second, third])
      applyCommand(s, { type: 'service', consistId: c.id, kind: 'repair' });
    expect(workshopInUse(s)).toBe(WORKSHOP_PLACES);
    expect(third.service).toBeUndefined();
    expect(third.status).toBe('Wartet auf Werkstatt · Platz 1');
    expect(s.workshop.queue).toEqual([third.vehicleIds[0]]);
    expect(validateSave(s)).toEqual(s);
    applyCommand(s, { type: 'couple', consistId: third.id, at: 'rear' });
    settleShunter(s);
    expect(second.vehicleIds).toHaveLength(1);
    c1.service!.remaining = 0.05;
    for (let i = 0; i < 10; i++) tick(s);
    expect(s.events.some((e) => e.radio?.line?.id === 'workshop-free')).toBe(
      false,
    );
    expect(third.service?.kind).toBe('repair');
    const starts = s.events.filter(
      (e) => e.radio?.line?.id === 'workshop-start',
    );
    expect(starts).toHaveLength(1);
    expect(starts[0].radio?.targets[0].id).toBe(third.vehicleIds[0]);
    expect(s.workshop.queue).toEqual([]);
  });

  it('drops a queued locomotive that leaves the stand', () => {
    const s = rich();
    const c1 = s.consists[0];
    c1.path = [{ edgeId: 'shed', direction: 1 }];
    c1.head = s.network.edges.shed.geometry.length - 2;
    const [a, b] = deliveredLocomotives(s, 2);
    const second = shedConsist(s, a, 14);
    const third = shedConsist(s, b, 30);
    for (const c of [c1, second, third])
      applyCommand(s, { type: 'service', consistId: c.id, kind: 'repair' });
    third.head -= 40;
    c1.service!.remaining = 0.05;
    for (let i = 0; i < 10; i++) tick(s);
    expect(
      s.events.filter((e) => e.radio?.line?.id === 'workshop-free'),
    ).toHaveLength(1);
    expect(s.events.some((e) => e.radio?.line?.id === 'workshop-start')).toBe(
      false,
    );
    tick(s);
    expect(s.workshop.queue).toEqual([]);
  });
});
