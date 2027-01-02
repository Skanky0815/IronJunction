import { parkShunterInShed } from '../../src/simulation/fixed-timetable';
import { runUntil } from '../helpers/scenario';
import { finishOrders } from '../helpers/cargo';
import { describe, expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { offers, offerFor } from '../../src/simulation/procurement';
import { book, upkeepRate } from '../../src/simulation/ledger';
import { validateSave } from '../../src/persistence/save';
import { compartmentCoachGameSetup } from '../../src/review/compartment-coach-game-setup';

const variants = [
  ['ab3', 19800, 6],
  ['b3', 18700, 5.5],
  ['bc3', 18300, 5.5],
  ['c3', 18700, 5.5],
  ['d3', 18700, 5.5],
  ['cc', 37400, 11],
  ['abc4', 37400, 11],
  ['ab4', 37400, 11],
  ['bcc05', 37400, 11],
  ['bcc07', 37400, 11],
  ['cc04', 37400, 11],
  ['cc06', 37400, 11],
  ['cc12', 37400, 11],
  ['cc12a', 37400, 11],
  ['bb18', 37400, 11],
  ['cc18', 37400, 11],
  ['sax3322', 37400, 11],
  ['saxOne', 37400, 11],
  ['saxC13', 37400, 11],
  ['saxC95', 13200, 4],
  ['saxBC01', 14300, 4.5],
  ['saxAB97', 37400, 11],
  ['saxBC97', 37400, 11],
  ['saxBC', 37400, 11],
  ['saxAB', 37400, 11],
  ['mffec3', 18700, 5.5],
] as const;

function richWorld() {
  const s = loadingWorld();
  book(s, 'Fracht', 200000, 'Testguthaben');
  return s;
}

describe('Beschaffung der Abteilwagen', () => {
  it('offers all supported coach types at coach prices', () => {
    const list = offers().filter(
      (o) =>
        o.kind === 'coach' &&
        wagonClasses.find((c) => c.model === o.model)?.shape === 'compartment',
    );
    expect(
      list.map((o) => wagonClasses.find((c) => c.model === o.model)!.key),
    ).toEqual([
      ...variants.map(([key]) => key),
      'prAB83',
      'prC83',
      'prAB91',
      'prBC91Car',
      'prC91',
      'prAB83I9',
      'prBC83',
      'prC83I10',
      'oldC',
      'el065',
      'el069',
      'el073',
    ]);
    for (const [key, price, upkeep] of variants) {
      const c = wagonClasses.find((c) => c.key === key)!;
      expect(offerFor(c.model)).toMatchObject({ price, upkeep, kind: 'coach' });
    }
  });

  it.each(variants)(
    'buys, saves and delivers %s empty with its proper dimensions and upkeep',
    (key, price, upkeep) => {
      const s = richWorld(),
        c = wagonClasses.find((c) => c.key === key)!;
      applyCommand(s, { type: 'buyVehicle', model: c.model });
      expect(s.purchases).toHaveLength(1);
      expect(s.ledger.balance).toBe(225000 - price);
      expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
      const priorUpkeep = upkeepRate(s);
      applyCommand(s, { type: 'requestFreight' });
      expect(
        s.consists.find((c) => c.id === 'uebergabe')!.vehicleIds,
      ).toContain('kauf-1');
      expect(s.vehicles['kauf-1']).toMatchObject({
        model: c.model,
        kind: 'coach',
        length: c.length,
        weight: c.weight,
        brakeCab: key !== 'saxC95' && key !== 'saxBC01',
        owner: 'Rail & Freight',
        load: 0,
        capacity: 0,
        cargo: 'Leer',
        orderId: null,
        purchaseCost: price,
        operatingCost: upkeep,
      });
      expect(s.orders.some((o) => o.vehicleId === 'kauf-1')).toBe(false);
      expect(s.ledger.totals.Beschaffung).toBe(-price);
      expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
      expect(upkeepRate(s) - priorUpkeep).toBe(upkeep);
    },
  );

  it.each([
    ['bb18', 'BB 218', 'BB 219'],
    ['saxC95', 'C Sa 95 1785', 'C Sa 95 1786'],
    ['saxBC01', 'BC 1189', 'BC 1190'],
    ['saxAB97', 'ABB 101', 'ABB 102'],
    ['saxBC97', 'BCC 1101', 'BCC 1102'],
    ['saxBC', 'BCC 1201', 'BCC 1202'],
    ['saxAB', 'ABB 201', 'ABB 202'],
    ['saxC13', 'C4 Sa 13 3501', 'C4 Sa 13 3502'],
  ])('delivers two numbered %s coaches', (key, first, second) => {
    const s = richWorld(),
      c = wagonClasses.find((c) => c.key === key)!;
    expect(offerFor(c.model)?.suppliers).toEqual([
      key === 'bb18' ? 'preussen' : 'sachsen',
    ]);
    for (let i = 0; i < 2; i++)
      applyCommand(s, { type: 'buyVehicle', model: c.model });
    applyCommand(s, { type: 'requestFreight' });
    expect([1, 2].map((i) => s.vehicles['kauf-' + i].number)).toEqual([
      first,
      second,
    ]);
  });
  it.each([
    ['bcc05', 'bcc07', 'BCC', 305],
    ['cc04', 'cc06', 'CC', 404],
    ['cc12', 'cc12a', 'CC', 404],
    ['cc12', 'cc18', 'CC', 404],
  ] as const)(
    'vergibt bei gemischten Bestellungen von %s und %s eindeutige Nummern',
    (first, second, mark, start) => {
      const s = richWorld();
      for (const key of [first, second, first, second]) {
        const c = wagonClasses.find((c) => c.key === key)!;
        expect(offerFor(c.model)?.suppliers).toEqual(['preussen']);
        applyCommand(s, { type: 'buyVehicle', model: c.model });
      }
      applyCommand(s, { type: 'requestFreight' });
      expect(s.purchases.map((p) => s.vehicles[p.id].number)).toEqual(
        [0, 2, 4, 6].map((delta) => mark + ' ' + (start + delta)),
      );
    },
  );
  it('numbers Saxon C4 coaches individually', () => {
    const s = richWorld();
    for (const key of ['saxOne', 'sax3322', 'saxOne']) {
      const c = wagonClasses.find((c) => c.key === key)!;
      expect(offerFor(c.model)?.suppliers).toEqual(['sachsen']);
      applyCommand(s, {
        type: 'buyVehicle',
        model: c.model,
        administration: 'sachsen',
      });
    }
    applyCommand(s, { type: 'requestFreight' });
    expect([1, 2, 3].map((i) => s.vehicles['kauf-' + i].number)).toEqual([
      'C4 Sa 11 3323',
      'C4 Sa 11 3324',
      'C4 Sa 11 3327',
    ]);
  });
  it('refuses another coach once the remaining money is insufficient', () => {
    const s = loadingWorld(),
      model = wagonClasses.find((c) => c.key === 'b3')!.model;
    applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'buyVehicle', model });
    expect(s.purchases).toHaveLength(1);
    expect(s.ledger.balance).toBe(6300);
    expect(s.events.at(-1)?.message).toContain('Kassenbestand');
  });

  it('keeps unshipped coaches pending without losing or charging them twice', () => {
    const s = richWorld(),
      model = wagonClasses.find((c) => c.key === 'c3')!.model;
    book(s, 'Fracht', 200000, 'Guthaben für überlangen Bestellzug');
    for (let i = 0; i < 20; i++) applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    const delivered = s.purchases.filter((p) => p.visit === 1);
    expect(delivered.length).toBeGreaterThan(0);
    expect(delivered.length).toBeLessThan(20);
    expect(
      Object.values(s.vehicles).filter((v) => v.id.startsWith('kauf-')),
    ).toHaveLength(delivered.length);
    expect(s.ledger.totals.Beschaffung).toBe(-374000);
    expect(validateSave(s)).toEqual(s);
  });

  it('couples an own coach for return and preserves it through collection and the next visit', () => {
    const s = richWorld();
    const model = wagonClasses.find((c) => c.key === 'ab3')!.model;
    applyCommand(s, { type: 'buyVehicle', model });
    parkShunterInShed(s);
    applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
    applyCommand(s, { type: 'requestFreight' });
    runUntil(s, (s) => s.freight?.phase === 'waiting');
    expect(validateSave(s)).toEqual(s);
    const cars = s.consists.find((c) => c.vehicleIds.includes('kauf-1'))!;
    finishOrders(s, cars.vehicleIds);
    applyCommand(s, { type: 'readyFreight', consistId: cars.id });
    expect(s.freight!.phase).toBe('collecting');
    expect(validateSave(s)).toEqual(s);
    runUntil(s, (s) => s.freight?.phase === 'departing', 120000);
    expect(validateSave(s)).toEqual(s);
    runUntil(s, (s) => s.freight?.phase === 'complete');
    expect(s.freight!.history[0].outboundIds).toContain('kauf-1');
    expect(validateSave(s)).toEqual(s);
    s.time = s.freight!.availableAt;
    applyCommand(s, { type: 'requestFreight' });
    expect(
      s.consists.filter((c) => c.vehicleIds.includes('kauf-1')),
    ).toHaveLength(1);
    expect(
      s.consists.find((c) => c.vehicleIds.includes('kauf-1'))!.offstage,
    ).toBeDefined();
    expect(s.ledger.totals.Beschaffung).toBe(-19800);
  });

  it('keeps the regular passenger train at Pw3 behind the engine plus B3/C3/C3/D3', () => {
    const s = compartmentCoachGameSetup();
    const train = s.consists.find((c) => c.id === 'personenzug')!;
    expect(
      train.vehicleIds.filter((id) => s.vehicles[id].kind === 'coach'),
    ).toHaveLength(5);
    expect(
      train.vehicleIds
        .map(
          (id) =>
            wagonClasses.find((c) => c.model === s.vehicles[id].model)?.key,
        )
        .filter(Boolean),
    ).toEqual(['pw3', 'b3', 'c3', 'c3', 'd3']);
    expect(validateSave(s)).toEqual(s);
  });
});
