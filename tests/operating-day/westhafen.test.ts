import { expect, it } from 'vitest';
import { runDay } from './day';
import { belowMinimum } from './report';

const minimum = {
  'g4 Kohle': 80,
  'g4 Schnittholz': 20,
  'g4 Seefisch': 20,
  'g4 Stückgut': 20,
  'g4 Kartoffeln': 20,
};

it('spielt Westhafen von 8 bis 21 Uhr', () => {
  const day = runDay('westhafen', 'hafen-t16');
  console.log([...day.notes, '', day.report].join('\n'));
  expect(day.faults).toEqual([]);
  expect(day.longestPause).toBeLessThan(4 * 3600);
  expect(belowMinimum(day.state, day.diary, minimum)).toEqual([]);
});
