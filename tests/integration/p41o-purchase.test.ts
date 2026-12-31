import { oldenburgNumber } from '../../src/shared/oldenburg-numbers';
import { classAssignment } from '../../src/simulation/locomotive-assignment';
import { placedP41OParts } from '../../src/rendering/s3-model';
import { P41O, s3ServicePoints } from '../../src/shared/s3-geometry';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { offers } from '../../src/simulation/procurement';
import { level } from '../../src/test-levels/levels/p41o';
import {
  p8GameMotion,
  initialP8Motion,
} from '../../src/rendering/p8-game-motion';
import { steamPoints } from '../../src/rendering/steam/steam-points';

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
const model = 'Oldenburgische P 4.1';
it('kauft zwei P 4.1 mit getrennten Dienstnummern und sieben Radsätzen', () => {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  for (let i = 0; i < 2; i++)
    applyCommand(s, {
      type: 'buyVehicle',
      model,
      administration: 'oldenburg',
    });
  const vs = s.purchases.map(purchasedVehicle);
  expect(vs.map((v) => v.number)).toEqual(['P 4.1 · 107', 'P 4.1 · 109']);
  expect(classAssignment(s, model).number).toBe('P 4.1 · 108');
  expect(
    Array.from({ length: 19 }, (_, i) =>
      oldenburgNumber(
        'p41o',
        1 + Math.floor(i / 2),
        i % 2 ? 'service' : 'purchase',
      ),
    ),
  ).toEqual(
    [
      107, 108, 109, 110, 111, 116, 129, 130, 131, 132, 133, 134, 139, 140, 141,
      142, 143, 144, 150,
    ].map((n) => 'P 4.1 · ' + n),
  );
  expect(vs[0]).toMatchObject({
    purchaseCost: expect.any(Number),
    operatingCost: expect.any(Number),
    water: 12000,
    fuel: 4000,
  });
  expect(exhaustKind(vs[0])).toBe('express');
  const wheels = axlesOf(vs[0]);
  expect(wheels).toHaveLength(7);
  expect(wheels).toEqual(
    [...P41O.tenderAxles, ...P41O.drivers, ...P41O.leading].map(
      (x) => x + P41O.shift,
    ),
  );
  expect(offers().find((o) => o.model === model)).toMatchObject({
    price: 76500,
    upkeep: 38.5,
    suppliers: ['oldenburg'],
  });
  expect(
    fleetEntries.some((g) => g.variants.some((v) => v.model === model)),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
});
it('synchronisiert Schläge und Raddrehung in beiden Ausrichtungen', () => {
  for (const facing of [1, -1] as const) {
    const s = level.build();
    const v = Object.values(s.vehicles).find((v) => v.model === model)!;
    v.facing = facing;
    expect(steamPoints(v).radius).toBe(0.875);
    const eye = vehiclePoses(s).find((p) => p.id === v.id)!;
    const heard = audibleLocos(s, cabEars(eye, 0)).find(
      (sound) => sound.id === v.id,
    );
    expect(heard?.beatsPerTurn).toBe(4);
    expect(heard?.beatMeters).toBeCloseTo((Math.PI * 1.75) / 4);
    const old = initialP8Motion(v);
    expect(p8GameMotion(old, v, s, 0.875).phase).toBe(0);
    const moved = { ...v, mileage: v.mileage + (Math.PI * 0.875) / 1000 };
    expect(p8GameMotion(old, moved, s, 0.875).phase).toBeCloseTo(
      -v.facing * Math.PI,
    );
  }
});

it('bewegt Gestänge und Deckel an den passenden Fahrzeugteilen', () => {
  const rest = placedP41OParts(),
    moved = placedP41OParts(0, 'model', { rotation: 1, water: 1, sand: 1 });
  for (const id of [
    'connecting-rod:1',
    'coupling-rods:-1',
    'water-lid',
    'sand-lid',
  ]) {
    const key = 'p41o:' + id;
    expect(rest.find((p) => p.id === key)).toBeDefined();
    expect(moved.find((p) => p.id === key)).not.toEqual(
      rest.find((p) => p.id === key),
    );
  }
  for (const kind of ['sand', 'coal', 'water'] as const) {
    const [a] = s3ServicePoints(kind, 'p41o');
    const parts = placedP41OParts(0, a.part);
    const pos = assemblyAnchor(parts, 'p41o:' + a.part, a.id)!;
    expect(pos.x).toBeCloseTo(a.position.x);
    expect(pos.z).toBeCloseTo(a.position.z);
  }
});
