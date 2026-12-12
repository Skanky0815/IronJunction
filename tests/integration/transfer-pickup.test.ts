import { returnState } from '../../src/test-levels/levels/e2e-rueckfahrt';
import { describe, expect, it } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { applyCommand, tick } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { validateSave } from '../../src/persistence/save';
import { vehiclesAt } from '../../src/simulation/neighbour-stock';
import { stock } from '../../src/simulation/economy-state';
import { returnFormation } from '../../src/simulation/transfer-formation';

const lok = (s: GameState) =>
  s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
const trip = (s: GameState) => s.transfers.trips[0];
const pickupIds = (s: GameState) =>
  vehiclesAt(s, 'lindenau')
    .map((v) => v.id)
    .filter((id) => id.startsWith('abholung-'));
const fromLindenau = (s: GameState) =>
  s.economy.transports.filter((t) => t.from === 'lindenau' && !t.cancelled);

function run(s: GameState, until: () => boolean, limit = 300000) {
  for (let i = 0; i < limit && !until(); i++) tick(s);
  expect(until()).toBe(true);
}

function arrived() {
  const s = loadingWorld();
  applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
  expect(fromLindenau(s).length).toBeGreaterThan(0);
  applyCommand(s, {
    type: 'departTransfer',
    consistId: lok(s).id,
    neighbourId: 'lindenau',
  });
  run(s, () => trip(s)?.phase === 'arrived');
  return s;
}

const reserved = (s: GameState) =>
  fromLindenau(s).map((t) => ({ id: t.id, assigned: t.assigned }));

describe('Eigene Lok holt die regulären Übergabewagen am Nachbarbahnhof', () => {
  it('verwirft alte Freigaben und erhält Reihung, Aufträge und Ladung bis Falkenried', () => {
    const s = returnState();
    s.paused = false;
    const [a, b, c] = pickupIds(s);
    const previous = ['formation-pwg', a, b, c];
    const wagonIds = ['formation-pwg', c, a, b];
    const cargo = () =>
      wagonIds.map((id) => {
        const { load, cargo } = s.vehicles[id];
        const order = s.orders.find((o) => o.vehicleId === id);
        return {
          id,
          load,
          cargo,
          order: order?.id,
          transport: order?.transportId,
        };
      });
    const before = cargo();
    expect(before.slice(1).every((v) => v.order && v.load > 0)).toBe(true);
    const entries = structuredClone(s.ledger.entries);
    const send = (ids: string[]) =>
      applyCommand(s, {
        type: 'returnTransfer',
        locomotiveId: 'lok-01',
        wagonIds,
        formation: {
          ...returnFormation(s, trip(s), ids),
          acceptViolations: true,
        },
      });
    send(previous);
    expect(trip(s).phase).toBe('arrived');
    expect(s.ledger.entries).toEqual(entries);
    expect(cargo()).toEqual(before);
    send(wagonIds);
    expect(trip(s).phase).toBe('returning');
    run(s, () => !s.transfers.trips.length);
    expect(lok(s).vehicleIds).toEqual(['lok-01', ...wagonIds]);
    expect(cargo()).toEqual(before);
  });

  it('stellt bei Ankunft beladene Übergabewagen für offene Transporte bereit', () => {
    const s = arrived();
    const ids = pickupIds(s);
    expect(ids.length).toBeGreaterThan(0);
    expect(s.transfers.pickups).toHaveLength(1);
    const calls = s.events.filter((e) => e.radio?.line?.id === 'pickup-ready');
    expect(calls).toHaveLength(1);
    expect(calls[0].radio).toMatchObject({
      speaker: 'friedrich-lehmann',
      targets: [{ kind: 'vehicle', id: 'lok-01' }],
      line: { vars: { count: String(ids.length) } },
    });
    for (const id of ids) {
      const order = s.orders.find((o) => o.vehicleId === id)!;
      expect(order.from).toBe('lindenau');
      expect(s.vehicles[id].load).toBeGreaterThan(0);
    }
    for (const t of fromLindenau(s))
      expect(t.assigned).toBeLessThanOrEqual(t.amount + 1e-6);
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });

  it('reserviert keine Ware doppelt mit der fremden Übergabe', () => {
    const s = arrived();
    applyCommand(s, { type: 'requestFreight' });
    for (const t of fromLindenau(s)) {
      const loaded = s.orders
        .filter((o) => o.transportId === t.id)
        .reduce((sum, o) => sum + o.amount, 0);
      expect(loaded).toBeLessThanOrEqual(t.amount + 1e-6);
      expect(t.assigned).toBeCloseTo(loaded, 6);
    }
  });

  it('gibt nicht mitgenommene Wagen samt Ware und Reservierung zurück', () => {
    const s = arrived();
    const ids = pickupIds(s);
    const before = reserved(s);
    const taken = ids.slice(0, 1);
    const coal = stock(s, 'lindenau', 'Kohle');
    applyCommand(s, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: taken,
      formation: {
        ...returnFormation(s, trip(s), taken),
        acceptViolations: true,
      },
    });
    for (const id of ids.slice(1)) expect(s.vehicles[id]).toBeUndefined();
    expect(lok(s).vehicleIds).toEqual(['lok-01', ...taken]);
    const kept = s.orders.find((o) => o.vehicleId === taken[0])!;
    const after = reserved(s);
    const released = before.reduce(
      (sum, t, i) => sum + t.assigned - after[i].assigned,
      0,
    );
    expect(released).toBeGreaterThan(0);
    expect(
      after.find((t) => t.id === kept.transportId)!.assigned,
    ).toBeGreaterThan(0);
    expect(stock(s, 'lindenau', 'Kohle')).toBeGreaterThanOrEqual(coal);
    expect(validateSave(structuredClone(s))).toBeTruthy();
    run(s, () => !lok(s).offstage);
    expect(s.vehicles[taken[0]]).toBeDefined();
    expect(validateSave(structuredClone(s))).toBeTruthy();
  });

  it('meldet, wenn es nichts weiter bereitzustellen gibt', () => {
    const s = arrived();
    const count = Object.keys(s.vehicles).length;
    applyCommand(s, { type: 'requestPickupWagons', locomotiveId: 'lok-01' });
    expect(s.events.at(-1)?.kind).toBe('warning');
    expect(Object.keys(s.vehicles)).toHaveLength(count);
  });

  it('prüft die Rückfahrt mit derselben Zugbildung wie die Abfahrt', () => {
    const s = arrived();
    const taken = pickupIds(s).slice(0, 2);
    const fines = () =>
      s.ledger.entries.filter((e) => e.ref?.startsWith('zugbildung:'));
    applyCommand(s, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: taken,
    });
    expect(trip(s).phase).toBe('arrived');
    expect(s.events.at(-1)?.kind).toBe('warning');
    const report = returnFormation(s, trip(s), taken);
    expect(report.violations.map((v) => v.code)).toContain('pwg');
    applyCommand(s, {
      type: 'returnTransfer',
      locomotiveId: 'lok-01',
      wagonIds: taken,
      formation: { ...report, acceptViolations: true },
    });
    expect(trip(s).phase).toBe('returning');
    expect(fines()).toEqual([
      expect.objectContaining({ amount: -report.fine }),
    ]);
    const loaded = validateSave(structuredClone(s));
    run(loaded, () => !lok(loaded).offstage);
    expect(
      loaded.ledger.entries.filter((e) => e.ref?.startsWith('zugbildung:')),
    ).toHaveLength(1);
  });
});
