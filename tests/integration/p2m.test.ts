import { level as p8o } from '../../src/test-levels/levels/p8-oldenburg';
import { level as p8m } from '../../src/test-levels/levels/p8-mecklenburg';
import { level as p31m } from '../../src/test-levels/levels/p31m';
import {
  placedP31MParts,
  movingP31M,
  placedP2MParts,
  movingP2M,
} from '../../src/rendering/p2-mecklenburg';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { level as p2m } from '../../src/test-levels/levels/p2m';
import { cityNumber } from '../../src/shared/t11-geometry';
import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { classAssignment } from '../../src/simulation/locomotive-assignment';
import { validateSave } from '../../src/persistence/save';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { audibleLocos } from '../../src/ui/sound/loco-hearing';
import { cabEars } from '../../src/ui/sound/sound-ears';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { vehiclePoses } from '../../src/simulation/track';
it.each([
  ['P 8', 290, 21500, p8o],
  ['P 8', 251, 21500, p8m],
  ['P 2', 60, 10500, p2m],
  ['P 3.1', 101, 12000, p31m],
] as const)(
  'liefert die %s ab Nummer %i mit vier Schlägen je Radumdrehung',
  (series, first, water, scene) => {
    const axles = series === 'P 8' ? 9 : 6,
      beats = 4,
      model =
        (scene === p8o ? 'Oldenburgische ' : 'Mecklenburgische ') + series,
      administration = scene === p8o ? 'oldenburg' : 'mecklenburg';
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
      const diameter = 1.75;
      expect(sound?.beatMeters).toBeCloseTo((Math.PI * diameter) / beats);
    }
  },
);
it('hält die Nummern der anderen Bauarten frei', () => {
  expect(cityNumber('p8-oldenburg', 3, 'purchase')).toBe('P 8 · 294');
  expect(cityNumber('p8-oldenburg', 3, 'service')).toBe('P 8 · 1290');
  expect(cityNumber('p31m', 21, 'purchase')).toBe('P 3.1 · 141');
  expect(cityNumber('p31m', 21, 'service')).toBe('P 3.1 · 1101');
  expect(cityNumber('p8-mecklenburg', 7, 'purchase')).toBe('P 8 · 263');
  expect(cityNumber('p8-mecklenburg', 7, 'service')).toBe('P 8 · 1251');
  expect(cityNumber('p2m', 3, 'service')).toBe('P 2 · 65');
  expect(cityNumber('p2m', 4, 'purchase')).toBe('P 2 · 1060');
});

it.each([
  ['p2', placedP2MParts, movingP2M, 7.3865],
  ['p31', placedP31MParts, movingP31M, 7.446],
] as const)(
  'bewegt die Treibstangen der %s bei unveränderten Puffermaßen',
  (root, place, move, half) => {
    const parts = place();
    expect(
      assemblyAnchor(parts, root + ':engine', 'buffer:front:left')!.x,
    ).toBeCloseTo(half, 4);
    expect(
      assemblyAnchor(parts, root + ':tender', 'buffer:rear:right')!.x,
    ).toBeCloseTo(-half, 4);
    expect(parts.filter((p) => p.id.endsWith(':rim'))).toHaveLength(12);
    const moving = move(0, { rotation: 1 }, 'model');
    for (const side of [-1, 1]) {
      const id = root + ':connecting-rod:' + side;
      expect(moving.find((p) => p.id === id)!.shapes).not.toEqual(
        parts.find((p) => p.id === id)!.shapes,
      );
    }
  },
);
