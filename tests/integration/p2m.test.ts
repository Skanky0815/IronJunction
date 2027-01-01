import { placedP2MParts, movingP2M } from '../../src/rendering/p2-mecklenburg';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { level as scene } from '../../src/test-levels/levels/p2m';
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
it('liefert die mecklenburgische P 2 mit vier Schlägen je Radumdrehung', () => {
  const series = 'P 2',
    first = 60,
    water = 10500,
    axles = 6,
    beats = 4,
    model = 'Mecklenburgische P 2',
    administration = 'mecklenburg' as const;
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
});
it('hält die Nummern der anderen Bauarten frei', () => {
  expect(cityNumber('p2m', 3, 'service')).toBe('P 2 · 65');
  expect(cityNumber('p2m', 4, 'purchase')).toBe('P 2 · 1060');
});

it('bewegt die Treibstangen bei unveränderten Puffermaßen', () => {
  const parts = placedP2MParts();
  expect(
    assemblyAnchor(parts, 'p2:engine', 'buffer:front:left')!.x,
  ).toBeCloseTo(7.3865, 4);
  expect(
    assemblyAnchor(parts, 'p2:tender', 'buffer:rear:right')!.x,
  ).toBeCloseTo(-7.3865, 4);
  expect(parts.filter((p) => p.id.endsWith(':rim'))).toHaveLength(12);
  const moving = movingP2M(0, { rotation: 1 }, 'model');
  for (const side of [-1, 1]) {
    const id = 'p2:connecting-rod:' + side;
    expect(moving.find((p) => p.id === id)!.shapes).not.toEqual(
      parts.find((p) => p.id === id)!.shapes,
    );
  }
});
