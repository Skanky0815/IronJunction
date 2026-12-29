import { levelData } from '../../src/levels/catalog';
import { coalBunkers } from '../../src/simulation/coal-bunkers';
import { settleDelivery } from '../../src/simulation/settlement';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { validateSave } from '../../src/persistence/save';
import { offers } from '../../src/simulation/procurement';
import { withPurchases } from '../../src/simulation/purchase-pickup';
import { book } from '../../src/simulation/ledger';
import { COAL_PRICE } from '../../src/simulation/prices';
import { freeCapacity, stock } from '../../src/simulation/economy-state';
import { coalLimit } from '../../src/simulation/neighbour-coal';

const offer = (prefix: string) =>
  offers().find((o) => o.kind === 'wagon' && o.label.startsWith(prefix))!.model;
const lok = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
const trip = (s: GameState) => s.transfers.trips[0];

function run(s: GameState, until: () => boolean, limit = 300000) {
  for (let i = 0; i < limit && !until(); i++) tick(s);
  expect(until()).toBe(true);
}

function atLindenau(model = offer('Omk')) {
  const s = loadingWorld();
  book(s, 'Fracht', 50000, 'Testguthaben');
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, {
    type: 'departTransfer',
    consistId: lok(s).id,
    neighbourId: 'lindenau',
  });
  run(s, () => trip(s)?.phase === 'arrived');
  applyCommand(s, { type: 'buyVehicle', model });
  return s;
}

const buy = (s: GameState, amount: number) =>
  applyCommand(s, {
    type: 'buyNeighbourCoal',
    locomotiveId: 'lok-01',
    vehicleId: 'kauf-1',
    amount,
  });
const coalEntries = (s: GameState) =>
  s.ledger.entries.filter((e) => e.category === 'Kohle');
const limitOf = (s: GameState) =>
  coalLimit(s, trip(s), withPurchases(s, 'lindenau').vehicles['kauf-1']);

describe('Kohle in Lindenau direkt in Wagen kaufen', () => {
  it('lädt die Kohle einmal gebucht in den Wagen und senkt den Vorrat', () => {
    const s = atLindenau();
    const amount = limitOf(s);
    expect(amount).toBeGreaterThan(0);
    const pit = stock(s, 'lindenau', 'Kohle');
    const bansen = stock(s, 'bw', 'Kohle');
    const before = coalEntries(s).length;
    buy(s, amount);
    buy(s, 1);
    expect(s.vehicles['kauf-1'].load).toBe(amount);
    expect(stock(s, 'lindenau', 'Kohle')).toBeCloseTo(pit - amount, 6);
    expect(stock(s, 'bw', 'Kohle')).toBe(bansen);
    expect(coalEntries(s).slice(before)).toEqual([
      expect.objectContaining({ amount: -amount * COAL_PRICE.pit }),
    ]);
    const order = s.orders.find((o) => o.vehicleId === 'kauf-1')!;
    expect(order).toMatchObject({ from: 'lindenau', to: 'bw' });
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });

  it('lehnt unpassende Wagen, zu große Mengen und fehlendes Geld ab', () => {
    const covered = atLindenau(offer('G · '));
    buy(covered, 1);
    expect(covered.events.at(-1)?.kind).toBe('warning');
    expect(covered.vehicles['kauf-1']?.load ?? 0).toBe(0);
    const s = atLindenau();
    const before = coalEntries(s).length;
    expect(limitOf(s)).toBeLessThanOrEqual(freeCapacity(s, 'bw', 'Kohle'));
    buy(s, limitOf(s) + 1);
    expect(s.events.at(-1)?.message).toContain('Höchstens');
    s.ledger.balance = COAL_PRICE.pit / 2;
    buy(s, 1);
    expect(s.vehicles['kauf-1']?.load ?? 0).toBe(0);
    expect(coalEntries(s)).toHaveLength(before);
  });

  it.each(['Omk · ', 'Omk[u]', 'Ot · '])(
    'bringt die gekaufte Kohle im %s zurück',
    (prefix) => {
      const s = atLindenau(offer(prefix));
      const amount = limitOf(s);
      buy(s, amount);
      const loaded = validateSave(structuredClone(s));
      expect(loaded.vehicles['kauf-1'].load).toBe(amount);
      expect(loaded.orders.find((o) => o.vehicleId === 'kauf-1')?.to).toBe(
        'bw',
      );
    },
  );
});

it('verlangt bei mehreren Bansen das Ziel und berechnet die gewählte Lieferung nur einmal', () => {
  const s = atLindenau(),
    level = levelData('falkenried'),
    { map, sites } = level;
  const bw = sites.find((i) => i.id === 'bw')!;
  const before = coalEntries(s).length;
  try {
    level.sites = sites.map((i) =>
      i.id === 'saw' ? { ...bw, id: 'saw', name: 'Bansen Süd' } : i,
    );
    s.economy.industries.find((i) => i.id === 'saw')!.stores = structuredClone(
      s.economy.industries.find((i) => i.id === 'bw')!.stores,
    );
    level.map = {
      ...map,
      cranes: [
        ...(map.cranes ?? []),
        { id: 'south', kind: 'coal', store: 'saw', track: 'shed', offset: 70 },
        { id: 'shared', kind: 'coal', store: 'saw', track: 'shed', offset: 95 },
      ],
    };
    expect(coalBunkers(s)).toHaveLength(2);
    expect(limitOf(s)).toBe(0);
    buy(s, 1);
    expect(s.vehicles['kauf-1']?.load ?? 0).toBe(0);
    const command = {
      type: 'buyNeighbourCoal',
      locomotiveId: 'lok-01',
      vehicleId: 'kauf-1',
      amount: 1,
    } as const;
    applyCommand(s, { ...command, target: 'lindenau' });
    expect(coalEntries(s)).toHaveLength(before);
    applyCommand(s, { ...command, target: 'saw' });
    const order = s.orders.find((o) => o.vehicleId === 'kauf-1')!;
    expect(order.to).toBe('saw');
    expect(coalEntries(s)).toHaveLength(before + 1);
    const balance = s.ledger.balance;
    settleDelivery(s, order, 1);
    expect(s.ledger.balance).toBe(balance);
    level.map = map;
    settleDelivery(s, order, 1);
    expect(s.ledger.balance).toBeGreaterThan(balance);
  } finally {
    Object.assign(level, { sites, map });
  }
}, 30000);
