import { expect, it } from 'vitest';
import { locoIdentity, plateText } from '../../src/rendering/loco-plates';
import { createGame } from '../../src/simulation/fixed-timetable';

it('builds the same plates for every locomotive number', () => {
  expect(plateText('front', 'G 8.1 · 5159')).toBe('5159');
  expect(plateText('cab', 'G 8.1 · 5159')).toBe('G 8.1\n5159');
  expect(plateText('tender', 'P 8 · 2424')).toBe('2424');
  expect(plateText('cab', 'T 11 · 7510')).toBe('T 11\n7510');
  expect(locoIdentity('K.P.E.V. T 3 · 6101')).toEqual({
    cls: 'T 3',
    serial: '6101',
  });
});

it('keeps K.P.E.V. out of every vehicle number', () => {
  const numbers = Object.values(createGame().vehicles).map((v) => v.number);
  expect(numbers.length).toBeGreaterThan(20);
  expect(numbers.filter((n) => /K\.?P\.?E\.?V/.test(n))).toEqual([]);
});
