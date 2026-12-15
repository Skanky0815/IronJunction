import { expect, it } from 'vitest';
import {
  unloading,
  atTimberYard,
  advanceLoading,
} from '../../src/test-levels/levels/e2e-kleinwalde-laden';
import { stock, storeState } from '../../src/simulation/economy-state';

it('bedient die abgestellten Wagen automatisch und bilanziert die Rückfracht', () => {
  const s = unloading();
  const verify = (expected: number[]) => {
    const amounts = [
      stock(s, 'kwLogs', 'Rundholz'),
      stock(s, 'kwCoal', 'Kohle'),
      stock(s, 'kwRamp', 'Stückgut'),
      stock(s, 'kwRamp', 'Kartoffeln'),
      stock(s, 'kwRamp', 'Getreidesäcke'),
    ];
    amounts.forEach((amount, i) => expect(amount).toBeCloseTo(expected[i]));
  };
  advanceLoading(s, 300);
  verify([12, 0, 0, 8, 8]);
  expect(s.orders.every((o) => o.phase === 'pending')).toBe(true);
  advanceLoading(s, 300);
  expect(s.orders.filter((o) => o.phase === 'working')).toHaveLength(3);
  advanceLoading(s, 660);
  verify([12, 9, 7, 8, 0]);
  expect(storeState(s, 'kwCoal', 'Kohle')?.consumed).toBe(1);
  expect(storeState(s, 'kwRamp', 'Stückgut')?.consumed).toBe(1);
  expect(s.vehicles['wagen-03'].load).toBe(0);
  expect(s.vehicles['wagen-04'].load).toBe(0);
  atTimberYard(s);
  advanceLoading(s, 12 * 60);
  verify([12 - (7 * 12) / 18, 9, 7, 0, 0]);
  advanceLoading(s, 11 * 60 + 2);
  verify([0, 9, 7, 0, 0]);
  expect(s.orders).toHaveLength(3);
  expect(s.orders.every((o) => o.phase === 'ready')).toBe(true);
  for (const [id, cargo, load] of [
    ['wagen-03', 'Rundholz', 12],
    ['wagen-04', 'Kartoffeln', 8],
    ['wagen-05', 'Getreidesäcke', 8],
  ] as const) {
    expect(s.vehicles[id]).toMatchObject({ cargo, load });
  }
});
