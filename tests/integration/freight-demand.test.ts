import { describe, expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { requestFreight } from '../../src/simulation/freight';
import { FREIGHT_BAGGAGE } from '../../src/simulation/freight-fleet';
import { applyCommand } from '../../src/simulation/engine';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { consistLength } from '../../src/simulation/track';
import { book } from '../../src/simulation/ledger';
import { validateSave } from '../../src/persistence/save';
import { finishOrders } from '../helpers/cargo';
import type { GameState } from '../../src/shared/types';

function cancelOpen(s: GameState) {
  for (const t of s.economy.transports)
    if (!t.cancelled && t.status !== 'fulfilled')
      applyCommand(s, { type: 'cancelTransport', transportId: t.id });
}

describe('Anforderung bedarfsgerechter Übergaben', () => {
  it('ändert ohne Transport-, Kauf- oder Abholbedarf keine Fahrzeuge, Bestände oder Aufträge', () => {
    const s = loadingWorld();
    cancelOpen(s);
    const vehicleIds = s.consists.flatMap((c) => c.vehicleIds);
    s.consists = [{ ...s.consists[0], vehicleIds }];
    const before = structuredClone(s);
    expect(() => requestFreight(s)).toThrow('Kein Wagenbedarf');
    expect(s).toEqual(before);
  });

  it('speichert genau die geplante Wagenwahl und hält den Pw aus der Fracht heraus', () => {
    const s = loadingWorld();
    requestFreight(s);
    const f = s.freight!;
    const c = s.consists.find((c) => c.id === f.consistId)!;
    expect(f.wagons.length).toBeGreaterThan(0);
    expect(f.wagons).toHaveLength(f.incomingIds.length);
    for (const [i, id] of f.incomingIds.entries()) {
      expect(wagonClass(s.vehicles[id].model)?.key).toBe(f.wagons[i].classKey);
      expect(s.vehicles[id].brakeCab).toBe(f.wagons[i].brakeCab);
    }
    expect(c.vehicleIds).toEqual([
      f.locomotiveId,
      FREIGHT_BAGGAGE,
      ...f.incomingIds,
    ]);
    expect(wagonClass(s.vehicles[FREIGHT_BAGGAGE].model)?.key).toBe('pw');
    expect(f.incomingIds).not.toContain(FREIGHT_BAGGAGE);
    expect(s.orders.some((o) => o.vehicleId === FREIGHT_BAGGAGE)).toBe(false);
    expect(consistLength(s, c)).toBeLessThanOrEqual(200);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    const loaded = validateSave(s);
    expect(loaded.freight!.wagons).toEqual(f.wagons);
    expect(loaded.consists.find((other) => other.id === c.id)).toEqual(c);
  });

  it('beginnt eine reine Abholung ohne Zustellwagen und ohne geschobene Einfahrt', () => {
    const s = loadingWorld();
    cancelOpen(s);
    finishOrders(
      s,
      s.consists.flatMap((c) => c.vehicleIds),
    );
    requestFreight(s);
    expect(s.freight).toMatchObject({
      phase: 'waiting',
      incomingIds: [],
      wagons: [],
    });
    const c = s.consists.find((c) => c.id === s.freight!.consistId)!;
    expect(c.offstage).toBe('east');
    expect(c.vehicleIds).toEqual([s.freight!.locomotiveId, FREIGHT_BAGGAGE]);
    expect(validateSave(s)).toEqual(s);
  });

  it('liefert einen Kauf ohne Füllwagen und rechnet den Dienst-Pw in die Länge ein', () => {
    const s = loadingWorld();
    cancelOpen(s);
    book(s, 'Zugleistung', 50000, 'Testguthaben');
    applyCommand(s, {
      type: 'buyVehicle',
      model: 'G · Gedeckter Verbandswagen',
    });
    const purchase = s.purchases.at(-1)!;
    requestFreight(s);
    expect(s.freight!.incomingIds).toEqual([purchase.id]);
    expect(s.freight!.wagons).toEqual([]);
    expect(validateSave(s)).toEqual(s);
  });
});
