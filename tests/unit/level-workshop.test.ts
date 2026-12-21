import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { validateSave } from '../../src/persistence/save';
import { inDepot } from '../../src/simulation/service';
import { repairStands, workshopPlaces } from '../../src/simulation/level-depot';
import {
  workshopGoal,
  inWorkshopSpan,
} from '../../src/simulation/workshop-goal';
import {
  serviceSites,
  serviceStepFor,
} from '../../src/simulation/service-sites';
import { serviceProgress } from '../../src/simulation/shunting-service';

it.each([
  ['kleinwalde', 0],
  ['falkenried', 2],
  ['westhafen', 5],
] as const)(
  'verwendet im Level %s dieselben Stände für Karte, Lokdienst und Spielstand',
  (id, count) => {
    const s = startStation(id, false);
    const saved = validateSave(s);
    expect(workshopPlaces(saved)).toBe(count);
    expect(serviceSites(saved.network, 'repair')).toHaveLength(count);
    for (const stand of repairStands(saved.network)) {
      const { edgeId, high } = stand;
      expect(workshopGoal(s.network, edgeId)?.distance).toBeCloseTo(high - 12);
      expect(inWorkshopSpan(s.network, edgeId, high - 27)).toBe(true);
      expect(inWorkshopSpan(s.network, edgeId, high - 29)).toBe(false);
      expect(high - stand.serviceLow).toBeCloseTo(id === 'westhafen' ? 39 : 60);
    }
  },
  30000,
);

it('erkennt den Wartungsbereich erst mit der ganzen Lok und nur am beauftragten Stand', () => {
  const s = startStation('falkenried', false),
    c = s.consists[0];
  const [a, b] = repairStands(s.network);
  const step = serviceStepFor(s.network, 'repair', a.edgeId)!;
  c.path = [{ edgeId: a.edgeId, direction: 1 }];
  c.head = a.serviceLow + s.vehicles[c.vehicleIds[0]].length - 0.1;
  expect(inDepot(s, c)).toBe(false);
  expect(serviceProgress(s, c, false, step)).toBe('interrupted');
  c.head += 0.2;
  expect(inDepot(s, c)).toBe(true);
  expect(inDepot(s, c, b.edgeId)).toBe(false);
  expect(serviceProgress(s, c, false, step)).toBe('done');
}, 30000);
