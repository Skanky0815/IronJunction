import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { validateSave } from '../../src/persistence/save';
import { offers, pendingPurchases } from '../../src/simulation/procurement';
import {
  purchaseStatus,
  releasePurchases,
  takePurchases,
  withPurchases,
} from '../../src/simulation/purchase-pickup';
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

const T3 = 'Preußische T 3';

function bought(...models: string[]) {
  const s = loadingWorld();
  book(s, 'Fracht', 200000, 'Testguthaben');
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  for (const model of models) applyCommand(s, { type: 'buyVehicle', model });
  return s;
}

function atLindenau(...models: string[]) {
  const s = bought(...models);
  applyCommand(s, {
    type: 'departTransfer',
    consistId: lok(s).id,
    neighbourId: 'lindenau',
  });
  run(s, () => trip(s)?.phase === 'arrived');
  return validateSave(structuredClone(s));
}

function takeBack(s: GameState, wagonIds: string[]) {
  const view = withPurchases(s, 'lindenau');
  const report = returnFormation(view, trip(s), wagonIds);
  applyCommand(s, {
    type: 'returnTransfer',
    locomotiveId: 'lok-01',
    wagonIds,
    formation: { ...report, acceptViolations: report.violations.length > 0 },
  });
}

const spent = (s: GameState) => s.ledger.totals.Beschaffung;

describe('Gekaufte Fahrzeuge bei der Übergabe mitnehmen', () => {
  it('lässt den Kauf ohne Übergabe beim Nachbarn stehen', () => {
    const s = bought(G10);
    expect(pendingPurchases(s).map((p) => p.id)).toEqual(['kauf-1']);
    expect(purchaseStatus(s, s.purchases[0])).toBe('Steht in Lindenau');
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });

  it.each([
    ['Wagen', G10],
    ['Lok', T3],
  ])('bringt den gekauften %s mit der eigenen Übergabe', (_, model) => {
    const s = atLindenau(model);
    const cost = spent(s);
    takeBack(s, ['kauf-1']);
    expect(lok(s).vehicleIds).toEqual(['lok-01', 'kauf-1']);
    expect(pendingPurchases(s)).toEqual([]);
    expect(purchaseStatus(s, s.purchases[0])).toBe('Unterwegs aus Lindenau');
    expect(validateSave(structuredClone(s))).toBeTruthy();
    run(s, () => !lok(s).offstage);
    expect(spent(s)).toBe(cost);
    expect(purchaseStatus(s, s.purchases[0])).toBeNull();
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });

  it('lässt nicht gewählte Käufe für die nächste Übergabe stehen', () => {
    const s = atLindenau(G10, G10);
    takeBack(s, ['kauf-2']);
    expect(pendingPurchases(s).map((p) => p.id)).toEqual(['kauf-1']);
    expect(s.vehicles['kauf-1']).toBeUndefined();
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });

  it('gibt früher zur Selbstabholung gestellte Käufe wieder zur Wahl frei', () => {
    const s = bought(G10);
    takePurchases(s, 'lindenau', ['kauf-1']);
    expect(pendingPurchases(s)).toEqual([]);
    releasePurchases(s);
    expect(pendingPurchases(s).map((p) => p.id)).toEqual(['kauf-1']);
    expect(s.vehicles['kauf-1']).toBeUndefined();
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });
});
