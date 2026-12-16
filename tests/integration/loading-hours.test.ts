import { loadingWorld } from '../../src/test-levels/loading-world';
import { describe, expect, it } from 'vitest';
import { HOUR, INDUSTRIES, openAt } from '../../src/simulation/industries';
import { openSeconds } from '../../src/simulation/night-production';
import { requestFreight } from '../../src/simulation/freight';
import { applyCommand, tick } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { pwpostRampState } from '../../src/test-levels/levels/e2e-pwpost-rampe';
import { deliveryWait } from '../../src/simulation/economy-wagons';
import { validateSave } from '../../src/persistence/save';

describe('Verladezeiten', () => {
  it.each(INDUSTRIES)('$name verlädt nur während der Arbeitszeit', (site) => {
    const work = openSeconds(site.hours, 0, 24 * HOUR);
    const loading = openSeconds(site.loading, 0, 24 * HOUR);
    expect(loading).toBeGreaterThan(0);
    expect(loading).toBeLessThan(work);
    for (const [from, to] of site.loading)
      expect(openSeconds(site.hours, from * HOUR, to * HOUR)).toBe(
        (to - from) * HOUR,
      );
    expect([9, 10]).toContain(site.loading[0][0]);
    for (const [start, end] of site.loading) {
      expect(start).toBeGreaterThanOrEqual(9);
      expect(end).toBeLessThanOrEqual(17);
      expect(openAt(site.loading, start * HOUR - 1)).toBe(false);
      expect(openAt(site.loading, start * HOUR)).toBe(true);
      expect(openAt(site.loading, end * HOUR - 1)).toBe(true);
      expect(openAt(site.loading, end * HOUR)).toBe(false);
    }
  });

  it('unterbricht die Entladung am Güterschuppen bis 14 Uhr', () => {
    const s = pwpostRampState();
    s.paused = false;
    s.time = 12 * HOUR - 0.05;
    const remaining = () => s.orders.map((o) => o.remaining);
    const before = remaining();
    tick(s);
    expect(s.orders.every((o) => o.phase === 'pending')).toBe(true);
    s.time = 14 * HOUR - 1;
    tick(s);
    expect(remaining()).toEqual(before);
    s.time = 14 * HOUR - 0.05;
    tick(s);
    expect(s.orders.filter((o) => o.phase === 'working')).toHaveLength(1);
    expect(remaining()).not.toEqual(before);
  });

  it('berücksichtigt den früheren Ladeschluss bei Weiterleitung nach Westhafen', () => {
    const s = loadingWorld();
    const order = s.orders.find((o) => o.operation === 'load')!;
    const loads = [{ ...order, to: 'westhafen' as const }];
    s.time = 16 * HOUR - 1;
    expect(deliveryWait(s, 'lindenau', loads)).toBeNull();
    s.time++;
    expect(deliveryWait(s, 'lindenau', loads)).toContain('Westhafen');
    expect(deliveryWait(s, 'lindenau', [])).toBeNull();
  });

  it('bildet während der Ladesperre keine neue Übergabe', () => {
    const s = createWorld();
    s.time = 23 * HOUR;
    const before = structuredClone(s);
    expect(() => requestFreight(s)).toThrow('09:00–17:00');
    expect(s).toEqual(before);
    s.time = (24 + 9) * HOUR;
    requestFreight(s);
    expect(s.freight?.incomingIds.length).toBeGreaterThan(0);
  });

  it.each([
    { neighbourId: 'lindenau', opening: 9, hours: '09:00–17:00' },
    { neighbourId: 'westhafen', opening: 10, hours: '10:00–16:00' },
  ])(
    'wartet in $neighbourId bis zur Öffnung am Folgetag',
    ({ neighbourId, opening, hours }) => {
      let s = createWorld();
      applyCommand(s, { type: 'interlockingMode', mode: 'automatic' });
      const consistId = s.consists.find((c) =>
        c.vehicleIds.includes('lok-01'),
      )!.id;
      applyCommand(s, { type: 'departTransfer', consistId, neighbourId });
      const trip = () => s.transfers.trips[0];
      for (let i = 0; i < 300000 && trip()?.phase === 'ordered'; i++) tick(s);
      expect(trip()?.phase).toBe('departed');
      s.time = 23 * HOUR;
      for (let i = 0; i < 60000 && !trip().waitReason.includes(hours); i++)
        tick(s);
      expect(trip().waitReason).toContain(hours);
      expect(trip().phase).toBe('departed');
      expect(s.transfers.pickups).toHaveLength(0);
      s = validateSave(structuredClone(s));
      applyCommand(s, { type: 'endDay' });
      expect(s.time).toBe((24 + 8) * HOUR);
      tick(s);
      expect(trip().phase).toBe('departed');
      s.time = (24 + opening) * HOUR;
      tick(s);
      expect(trip().phase).toBe('arrived');
      expect(trip().waitReason).toBe('');
      if (neighbourId === 'lindenau')
        expect(s.transfers.pickups).toHaveLength(1);
    },
  );
});
