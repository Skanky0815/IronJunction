import { turnTable, tickTable } from '../../src/simulation/turntable';
import { it, expect } from 'vitest';
import {
  districtSnapshot,
  unpackDistrict,
} from '../../src/simulation/district-save';
import { validateSave } from '../../src/persistence/save';
import { createDistrict, tickDistrict } from '../../src/simulation/district';

it('übernimmt verspätete Züge mit Wagen und Ladung in beiden Richtungen', () => {
  let states = createDistrict('westhafen');
  let active = states.westhafen;
  active.paused = false;
  const p = states.falkenried.passenger!;
  const earliest = p.nextDue + 420;
  p.availableAt = p.nextDue + 420;
  let checked = false;
  for (let i = 0; i < 20 * 12600; i++) {
    tickDistrict(states, active);
    const trip = active.district!.journeys.find((j) => j.number === 6702);
    if (trip && !checked) {
      checked = true;
      const { falkenried: f, westhafen: w } = states;
      const ids = f.consists.find((c) => c.id === trip.sender)!.vehicleIds;
      expect(
        w.consists.find((c) => c.id === trip.receiver)!.vehicleIds,
      ).toEqual(ids);
      for (const id of ids)
        expect(w.vehicles[id].load).toBe(f.vehicles[id].load);
      const saved = validateSave(districtSnapshot(states, w));
      states = unpackDistrict(saved);
      active = states.westhafen;
    }
  }
  const { falkenried: f, westhafen: w, kleinwalde: k } = states;
  expect(checked).toBe(true);
  expect(k.time).toBe(f.time);
  expect(w.time).toBe(f.time);
  const trips = f.district!.journeys;
  for (const number of [802, 803, 804, 805, 6702, 6703, 102, 12, 1901]) {
    const j = trips.find((j) => j.number === number)!;
    expect(j, String(number)).toBeDefined();
    expect(j.arrived, String(number)).toBeGreaterThan(j.released);
    expect(j.released).toBeGreaterThanOrEqual(j.departed);
  }
  expect(trips[0].departed).toBeGreaterThan(earliest);
  expect(trips[0].arrived).toBeGreaterThan(8 * 3600 + 45 * 60);
  expect(trips.find((j) => j.number === 803)!.departed).toBeGreaterThan(
    trips[0].arrived!,
  );
  expect(validateSave(districtSnapshot(states, f)).time).toBe(f.time);
}, 180000);

it('startet bei gesperrtem Zulauf keinen Ersatzzug und pausiert das ganze Netz', () => {
  const states = createDistrict('falkenried');
  const { falkenried: f, westhafen: w } = states;
  const r = w.westhafenRuns![0];
  const time = f.time;
  tickDistrict(states, f);
  expect(w.time).toBe(time);
  f.passenger!.enabled = false;
  r.due = time;
  f.paused = false;
  tickDistrict(states, f);
  expect(r.phase).toBe('scheduled');
  expect(r.waitReason).toContain('Falkenried');
  expect(f.district!.journeys).toHaveLength(0);
});

it('lädt die Bühne während der Drehung und nach Rückkehr zur Zufahrt', () => {
  const states = createDistrict('westhafen');
  const w = states.westhafen;
  turnTable(w, { stall: 5 });
  tickTable(w, 1);
  const resumed = unpackDistrict(validateSave(districtSnapshot(states, w)));
  const bw = resumed.westhafen;
  expect(bw.network.edges.table.to).toBe('rotorB');
  tickTable(bw, 11);
  expect(bw.network.edges.table.to).toBe('bay5');
  turnTable(bw, { stall: 3 });
  tickTable(bw, 11);
  expect(
    validateSave(districtSnapshot(resumed, bw)).network.edges.table.from,
  ).toBe('bwe');
}, 30000);
