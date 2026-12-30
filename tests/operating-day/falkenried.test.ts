import { expect, it } from 'vitest';
import { runDay } from './day';
import { belowMinimum } from './report';

const minimum = {
  'saw Rundholz': 40,
  'saw Stückgut': 20,
  'goodsShed Stückgut': 20,
  'mine Schotter': 40,
};

it('spielt Falkenried von 8 bis 21 Uhr', () => {
  const day = runDay('falkenried', 'lok-01');
  console.log([...day.notes, '', day.report].join('\n'));
  expect(day.faults).toEqual([]);
  expect(day.longestPause).toBeLessThan(4 * 3600);
  expect(belowMinimum(day.state, day.diary, minimum)).toEqual([]);
});
