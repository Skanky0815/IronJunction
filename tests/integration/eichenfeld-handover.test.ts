import { assignLoad } from '../helpers/freight-orders';
import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { validateSave } from '../../src/persistence/save';
import { tick } from '../../src/simulation/engine';
it('speichert Lokumlauf und die abgesetzte Wagengruppe', () => {
  let s = startStation('eichenfeld');
  s.paused = false;
  let saved = false;
  for (let i = 0; i < 72000 && s.time < 9 * 3600; i++) {
    tick(s);
    if (!saved && s.scheduledRuns?.some((r) => r.phase === 'neck')) {
      s = validateSave(JSON.parse(JSON.stringify(s)));
      s.paused = false;
      saved = true;
    }
  }
  const ids = ['dg-wagen-5', 'dg-wagen-6'];
  const group = s.consists.find((c) => c.vehicleIds.includes(ids[0]))!;
  expect(group.vehicleIds).toEqual(ids);
  expect(s.orders).toHaveLength(0);
  for (const id of ids) assignLoad(s, id, 'kohle', 'falkenried', 'Kohle');
  expect(s.orders.map((o) => o.vehicleId).sort()).toEqual(ids);
  expect(group.path.some((p) => p.edgeId === 'G5')).toBe(true);
  expect(s.timetable.entries.some((t) => t.number === 1003)).toBe(true);
  expect(saved).toBe(true);
  validateSave(JSON.parse(JSON.stringify(s)));
}, 90000);
