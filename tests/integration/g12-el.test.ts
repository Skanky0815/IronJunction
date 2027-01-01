import { level as g3m } from '../../src/test-levels/levels/g3-mecklenburg';
import { level as mecklenburg } from '../../src/test-levels/levels/g81-mecklenburg';
import { cityNumber } from '../../src/shared/t11-geometry';
import { level as g3 } from '../../src/test-levels/levels/g3-elsass';
import { level as g81 } from '../../src/test-levels/levels/g81-elsass';
import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { classAssignment } from '../../src/simulation/locomotive-assignment';
import { validateSave } from '../../src/persistence/save';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { level as g10 } from '../../src/test-levels/levels/g10-elsass';
import { level as early } from '../../src/test-levels/levels/g121-elsass';
import { level as later } from '../../src/test-levels/levels/g12-elsass';
import { audibleLocos } from '../../src/ui/sound/loco-hearing';
import { cabEars } from '../../src/ui/sound/sound-ears';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { vehiclePoses } from '../../src/simulation/track';

it.each([
  ['G 3', 350, 10500, 6, g3m, 4],
  ['G 3', 1212, 10500, 5, g3, 4],
  ['G 8.1', 481, 16500, 7, mecklenburg, 4],
  ['G 8.1', 5151, 16500, 7, g81, 4],
  ['G 10', 5401, 16500, 8, g10, 4],
  ['G 12.1', 5551, 21500, 10, early, 6],
  ['G 12', 5563, 20000, 9, later, 6],
] as const)(
  'liefert %s Nr. %i und synchronisiert die Schläge je Umdrehung',
  (series, first, water, axles, scene, beats) => {
    const mffe = scene === mecklenburg || scene === g3m;
    const administration = mffe ? 'mecklenburg' : 'elsass';
    const model =
      (mffe ? 'Mecklenburgische ' : 'Elsaß-Lothringische ') + series;
    const s = loadingWorld();
    s.ledger.balance = 400000;
    s.ledger.totals.Fracht = 375000;
    for (let i = 0; i < 2; i++)
      applyCommand(s, { type: 'buyVehicle', model, administration });
    expect(s.purchases).toHaveLength(2);
    applyCommand(s, { type: 'requestFreight' });
    for (const [i, p] of s.purchases.entries()) {
      const v = s.vehicles[p.id];
      expect(v).toMatchObject({
        model,
        water,
        number: series + ' · ' + (first + 2 * i),
        administration,
      });
      expect(axlesOf(v)).toHaveLength(axles);
    }
    expect(classAssignment(s, model).number).toBe(series + ' · ' + (first + 1));
    expect(validateSave(s)).toEqual(s);
    expect(
      fleetEntries.some((g) => g.variants.some((v) => v.model === model)),
    ).toBe(true);
    for (const facing of [1, -1] as const) {
      const state = scene.build();
      const v = Object.values(state.vehicles).find((v) => v.model === model)!;
      v.facing = facing;
      const pose = vehiclePoses(state).find((p) => p.id === v.id)!;
      const sound = audibleLocos(state, cabEars(pose, 0)).find(
        (a) => a.id === v.id,
      );
      expect(sound?.beatsPerTurn).toBe(beats);
      const diameter =
        scene === g3 ? 1.33 : scene === g3m || series === 'G 8.1' ? 1.35 : 1.4;
      expect(sound?.beatMeters).toBeCloseTo((Math.PI * diameter) / beats);
    }
  },
);

it('überspringt die späteren mecklenburgischen G 8.1 Nr. 491 und 492', () => {
  expect(cityNumber('g81-mecklenburg', 5, 'service')).toBe('G 8.1 · 490');
  expect(cityNumber('g81-mecklenburg', 6, 'purchase')).toBe('G 8.1 · 1481');
  expect(cityNumber('g81-mecklenburg', 6, 'service')).toBe('G 8.1 · 1482');
});
