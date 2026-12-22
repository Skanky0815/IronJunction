import { describe, expect, it } from 'vitest';
import type { DomainEvent } from '../../src/shared/types';
import { continues, mergeToast, TOAST_MS } from '../../src/ui/radio/radio-feed';

const call = (from: string, id: number, message = 'Meldung'): DomainEvent => ({
  id,
  time: id,
  message,
  kind: 'info',
  radio: { role: 'driver', from, targets: [] },
});

describe('Funkeinblendungen', () => {
  it.each([true, false])(
    'ersetzt nur die letzte Entfernungsansage (Zeitraffer %s)',
    (bundle) => {
      let list = mergeToast([], call('Rangierer', 1), bundle, 0);
      for (const id of [2, 3]) {
        const e = call('Rangierer', id);
        e.radio!.line = {
          id: 'shunt-distance',
          vars: { meters: id === 2 ? '5' : '2' },
        };
        list = mergeToast(list, e, bundle, id);
      }
      expect(list.map((t) => t.ids)).toEqual([[3, 2], [1]]);
      expect(list[0].count).toBe(1);
    },
  );
  it('erkennt einen geladenen Spielstand am fehlenden letzten Ereignis', () => {
    const events = [call('A', 1), call('A', 2)];
    expect(continues(null, events)).toBe(false);
    expect(continues({ id: 2, time: 2, message: 'Meldung' }, events)).toBe(
      true,
    );
    expect(continues({ id: 2, time: 2, message: 'anders' }, events)).toBe(
      false,
    );
    expect(continues({ id: 7, time: 7, message: 'Meldung' }, events)).toBe(
      false,
    );
  });

  it('stapelt neue Meldungen oben und bündelt im Zeitraffer nach Absender', () => {
    let list = mergeToast([], call('A', 1), false, 0);
    list = mergeToast(list, call('B', 2), false, 0);
    list = mergeToast(list, call('A', 3), false, 0);
    expect(list.map((t) => t.event.id)).toEqual([3, 2, 1]);
    let fast = mergeToast([], call('A', 1), true, 0);
    fast = mergeToast(fast, call('B', 2), true, 0);
    fast = mergeToast(fast, call('A', 3), true, 100);
    expect(fast.map((t) => [t.event.id, t.count])).toEqual([
      [3, 2],
      [2, 1],
    ]);
    expect(fast[0].until).toBe(100 + TOAST_MS);
  });
});
