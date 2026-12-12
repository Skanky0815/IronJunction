import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { validateSave } from '../../src/persistence/save';
import { offers, pendingPurchases } from '../../src/simulation/procurement';
import { purchaseStatus } from '../../src/simulation/purchase-pickup';
import { vehiclesAt } from '../../src/simulation/neighbour-stock';
import { book } from '../../src/simulation/ledger';
import { returnFormation } from '../../src/simulation/transfer-formation';

const G10 = offers().find(
  (o) => o.kind === 'wagon' && o.label.startsWith('G · '),
)!.model;
const lok = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
const trip = (s: GameState) => s.transfers.trips[0];

function run(s: GameState, until: () => boolean, limit = 300000) {
  for (let i = 0; i < limit && !until(); i++) tick(s);
  expect(until()).toBe(true);
}

function bought(pickup: boolean) {
  const s = loadingWorld();
  book(s, 'Fracht', 50000, 'Testguthaben');
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  applyCommand(s, { type: 'buyVehicle', model: G10 });
  if (pickup)
    applyCommand(s, {
      type: 'purchasePickup',
      purchaseId: 'kauf-1',
      pickup: true,
    });
  return s;
}

const spent = (s: GameState) => s.ledger.totals.Beschaffung;

describe('Gekaufte Wagen selbst in Lindenau abholen', () => {
  it('stellt den Wagen in Lindenau bereit und nimmt ihn aus der Lieferung', () => {
    const s = bought(true);
    expect(vehiclesAt(s, 'lindenau').map((v) => v.id)).toContain('kauf-1');
    expect(pendingPurchases(s)).toEqual([]);
    expect(purchaseStatus(s, s.purchases[0])).toBe('Abholbereit in Lindenau');
    applyCommand(s, { type: 'requestFreight' });
    expect(s.freight!.incomingIds).not.toContain('kauf-1');
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });

  it('bringt genau denselben Wagen mit der eigenen Übergabe nach Falkenried', () => {
    const s = bought(true);
    const cost = spent(s),
      vehicles = Object.keys(s.vehicles).length;
    applyCommand(s, {
      type: 'departTransfer',
      consistId: lok(s).id,
      neighbourId: 'lindenau',
    });
    run(s, () => trip(s)?.phase === 'arrived');
    const loaded = validateSave(structuredClone(s));
    applyCommand(loaded, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: ['kauf-1'],
      formation: {
        ...returnFormation(loaded, trip(loaded), ['kauf-1']),
        acceptViolations: true,
      },
    });
    expect(lok(loaded).vehicleIds).toEqual(['lok-01', 'kauf-1']);
    expect(purchaseStatus(loaded, loaded.purchases[0])).toBe(
      'Unterwegs aus Lindenau',
    );
    applyCommand(loaded, {
      type: 'purchasePickup',
      purchaseId: 'kauf-1',
      pickup: false,
    });
    expect(loaded.events.at(-1)?.kind).toBe('warning');
    expect(loaded.purchases[0].pickup).toBe('lindenau');
    expect(loaded.vehicles['kauf-1']).toBeDefined();
    run(loaded, () => !lok(loaded).offstage);
    expect(Object.keys(loaded.vehicles)).toHaveLength(vehicles);
    expect(spent(loaded)).toBe(cost);
    expect(purchaseStatus(loaded, loaded.purchases[0])).toBeNull();
    expect(validateSave(structuredClone(loaded))).toBeTruthy();
  });

  it('lässt die Selbstabholung zurücknehmen, ohne Wagen oder Kauf zu verdoppeln', () => {
    const s = bought(true);
    const cost = spent(s);
    applyCommand(s, {
      type: 'purchasePickup',
      purchaseId: 'kauf-1',
      pickup: false,
    });
    expect(s.vehicles['kauf-1']).toBeUndefined();
    expect(pendingPurchases(s).map((p) => p.id)).toEqual(['kauf-1']);
    applyCommand(s, {
      type: 'purchasePickup',
      purchaseId: 'kauf-1',
      pickup: true,
    });
    applyCommand(s, {
      type: 'purchasePickup',
      purchaseId: 'kauf-1',
      pickup: true,
    });
    expect(
      s.consists.flatMap((c) => c.vehicleIds).filter((id) => id === 'kauf-1'),
    ).toHaveLength(1);
    expect(spent(s)).toBe(cost);
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });

  it('liefert ohne Selbstabholung wie bisher mit der Übergabe', () => {
    const s = bought(false);
    applyCommand(s, { type: 'requestFreight' });
    expect(s.freight!.incomingIds).toContain('kauf-1');
    expect(s.purchases[0].pickup).toBeNull();
  });
});
