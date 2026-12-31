import { xviiihPlates } from '../../src/rendering/xviiih-model';
import { classAssignment } from '../../src/simulation/locomotive-assignment';
import { xviiihAnchors } from '../../src/rendering/xviiih-gear';
import {
  t11GameMotion,
  initialT11Motion,
} from '../../src/rendering/t11-game-motion';
import { steamPoints } from '../../src/rendering/steam/steam-points';
import { levels } from '../../src/test-levels/levels/e2e-ptl';
import { it, expect } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { validateSave } from '../../src/persistence/save';
import { vehiclePoses } from '../../src/simulation/track';
import { cabEars } from '../../src/ui/sound/sound-ears';
import { audibleLocos, exhaustKind } from '../../src/ui/sound/loco-hearing';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
const model = 'Sächsische XVIII H';
it('kauft zwei XVIII H mit getrennten Dienstnummern und zehn Radsätzen', () => {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  for (let i = 0; i < 2; i++)
    applyCommand(s, {
      type: 'buyVehicle',
      model,
      administration: 'sachsen',
    });
  const vs = s.purchases.map(purchasedVehicle);
  expect(vs.map((v) => v.number)).toEqual(['XVIII H · 201', 'XVIII H · 203']);
  expect(classAssignment(s, model).number).toBe('XVIII H · 202');
  expect(xviiihPlates(vs[1].number)[2][0]).toBe('203');
  expect(vs[0]).toMatchObject({
    purchaseCost: expect.any(Number),
    operatingCost: expect.any(Number),
    water: 31000,
    fuel: 7000,
  });
  expect(exhaustKind(vs[0])).toBe('express');
  const wheels = axlesOf(vs[0]);
  expect(wheels).toHaveLength(10);
  const anchors = xviiihAnchors(0, false, {});
  for (const [i, x] of wheels.entries()) {
    expect(x).toBeCloseTo(anchors['wheel:' + i + ':1'].x);
  }
  expect(
    fleetEntries.some((g) => g.variants.some((v) => v.model === model)),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
});
it('synchronisiert Schläge und Raddrehung in beiden Ausrichtungen', () => {
  for (const id of ['xviiih', 'xviiih-rueckwaerts']) {
    const s = levels()
      .find((l) => l.id === id)!
      .build();
    const v = Object.values(s.vehicles).find((v) => v.model === model)!;
    expect(v.number).toBe('XVIII H · 201');
    expect(steamPoints(v).radius).toBe(0.9525);
    const eye = vehiclePoses(s).find((p) => p.id === v.id)!;
    const heard = audibleLocos(s, cabEars(eye, 0)).find(
      (sound) => sound.id === v.id,
    );
    expect(heard?.beatsPerTurn).toBe(6);
    expect(heard?.beatMeters).toBeCloseTo((Math.PI * 1.905) / 6);
    const old = initialT11Motion(v);
    expect(t11GameMotion(old, v, s, 0.9525).phase).toBe(0);
    const moved = { ...v, mileage: v.mileage + (Math.PI * 0.9525) / 1000 };
    expect(t11GameMotion(old, moved, s, 0.9525).phase).toBeCloseTo(
      -v.facing * Math.PI,
    );
  }
});
