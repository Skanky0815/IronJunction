import { expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import {
  serviceSites,
  serviceStepFor,
} from '../../src/simulation/service-sites';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';
import { formationTracks } from '../../src/simulation/level-shunting';
import { yard } from '../../src/simulation/level-services';
import { validSteps } from '../../src/simulation/shunting-plan';
import { occupancy } from '../../src/simulation/track';

it.each([
  ['kleinwalde', 't11-01', 0, []],
  ['falkenried', 'lok-01', 2, ['g2', 'g3', 'g4']],
  ['westhafen', 'hafen-t16', 5, ['g6']],
] as const)(
  'prüft Rangierziele und Lokstände in %s',
  (id, locomotiveId, count, tracks) => {
    const s = startStation(id);
    expect(formationTracks(s)).toEqual(tracks);
    expect(serviceSites(s.network, 'repair')).toHaveLength(count);
    const step = { kind: 'water' as const, craneId: 'platform', label: 'Kran' };
    expect(validSteps(s, [step])).toBe(id === 'westhafen');
    expect(
      validSteps(s, [
        { kind: 'load', site: 'mine', orderIds: ['x'], label: 'Test' },
      ]),
    ).toBe(id === 'falkenried');
    const edgeId = s.network.stations![0].trackIds[0];
    applyCommand(s, {
      type: 'planShunting',
      locomotiveId,
      steps: [{ kind: 'drive', edgeId, distance: 20, label: 'Gleis' }],
    });
    expect(s.shunting).toHaveLength(1);
    expect(validateSave(s).shunting).toEqual(s.shunting);
    s.shunting[0].steps = [{ ...step, craneId: 'fremd' }];
    expect(() => validateSave(s)).toThrow(/Rangierauftrag/);
  },
);

it.each(['p3k', 'p4k'])(
  'speichert die laufende Fahrt zum gemeinsamen Kran auf %s',
  (edgeId) => {
    const s = startStation('westhafen', false);
    s.interlockingMode = 'automatic';
    const locomotiveId = 'hafen-t16';
    const c = s.consists.find((c) => c.id === 'hafenlok')!;
    c.path = [{ edgeId, direction: 1 }];
    c.head = 16;
    s.vehicles[locomotiveId].water = 1;
    const step = serviceStepFor(s.network, 'water', 'platform')!;
    expect(step.label).toBe('Wasserkran P3/P4');
    applyCommand(s, { type: 'planShunting', locomotiveId, steps: [step] });
    applyCommand(s, { type: 'startShunting', locomotiveId });
    s.paused = false;
    tick(s);
    expect(c.journey?.service, s.shunting[0].reason).toBe('water');
    const loaded = validateSave(s);
    for (let i = 0; i < 5000 && loaded.shunting[0].status === 'running'; i++)
      tick(loaded);
    expect(loaded.shunting[0].status, loaded.shunting[0].reason).toBe('done');
    expect(loaded.vehicles[locomotiveId].water).toBeGreaterThan(1);
  },
);
it('stellt die abholreifen Dg-Wagen auf dem Abholgleis bereit', () => {
  const s = startStation('westhafen');
  s.interlockingMode = 'automatic';
  const locomotiveId = 'hafen-t16';
  const c = s.consists.find((c) => c.id === 'hafenlok')!;
  const group = yard(s).wagons;
  const goods = s.consists.find((x) => x.vehicleIds.includes(group[0]))!;
  goods.vehicleIds = goods.vehicleIds.filter((id) => !group.includes(id));
  c.vehicleIds.push(...group);
  c.path = [{ edgeId: yard(s).pickup, direction: 1 }];
  c.head = 120;
  for (const vehicleId of group)
    s.orders.push({
      id: 'B' + vehicleId,
      vehicleId,
      transportId: 'T' + vehicleId,
      from: 'k2',
      to: 'falkenried',
      site: 'k2',
      operation: 'load',
      commodity: 'Kohle',
      amount: 15,
      duration: 20,
      remaining: 0,
      phase: 'ready',
    });
  applyCommand(s, { type: 'dispatchShunting', locomotiveId, goal: 'form' });
  expect(s.shunting[0]?.steps, s.events.at(-1)?.message).toMatchObject([
    { kind: 'drive', edgeId: 'g6' },
    { kind: 'detach' },
  ]);
  applyCommand(s, { type: 'startShunting', locomotiveId });
  s.paused = false;
  for (let i = 0; i < 6000 && s.shunting[0].status === 'running'; i++) tick(s);
  expect(s.shunting[0].status, s.shunting[0].reason).toBe('done');
  expect(c.vehicleIds).toEqual([locomotiveId]);
  expect(
    occupancy(s)
      .filter((p) => group.includes(p.vehicleId))
      .map((p) => p.edgeId),
  ).toEqual(['g6', 'g6']);
});
