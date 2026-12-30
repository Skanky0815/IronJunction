import { expect, it } from 'vitest';
import { runDay } from './day';

it('spielt Falkenried von 8 bis 21 Uhr', () => {
  const day = runDay('falkenried', 'lok-01');
  console.log([...day.notes, '', day.report].join('\n'));
  expect(day.faults).toEqual([]);
  expect(day.longestPause).toBeLessThan(4 * 3600);
});
