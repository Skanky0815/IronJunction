import { classAssignment } from '../../src/simulation/locomotive-assignment';
import { placedS3OParts } from '../../src/rendering/s3-model';
import { s3oNumber, S3O, s3ServicePoints } from '../../src/shared/s3-geometry';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { offers } from '../../src/simulation/procurement';
import { level } from '../../src/test-levels/levels/s3o';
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
const model = 'Oldenburgische S 3';
it('kauft zwei S 3 mit getrennten Dienstnummern und acht Radsätzen', () => {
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
  expect(vs.map((v) => v.number)).toEqual(['S 3 · 151', 'S 3 · 153']);
  expect(classAssignment(s, model).number).toBe('S 3 · 152');
  expect(
    [1, 2, 3].flatMap((n) => [
      s3oNumber(n, 'purchase'),
      s3oNumber(n, 'service'),
    ]),
  ).toEqual([151, 152, 153, 154, 160, 161].map((n) => 'S 3 · ' + n));
  expect(vs[0]).toMatchObject({
    purchaseCost: expect.any(Number),
    operatingCost: expect.any(Number),
    water: 20000,
    fuel: 5000,
  });
  expect(exhaustKind(vs[0])).toBe('express');
  const wheels = axlesOf(vs[0]);
  expect(wheels).toHaveLength(8);
  expect(wheels).toEqual(
    [...S3O.tenderAxles, ...S3O.drivers, ...S3O.leading].map(
      (x) => x + S3O.shift,
    ),
  );
  expect(offers().find((o) => o.model === model)).toMatchObject({
    price: 100000,
    upkeep: 50,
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
    expect(steamPoints(v).radius).toBe(0.99);
    const eye = vehiclePoses(s).find((p) => p.id === v.id)!;
    const heard = audibleLocos(s, cabEars(eye, 0)).find(
      (sound) => sound.id === v.id,
    );
    expect(heard?.beatsPerTurn).toBe(2);
    expect(heard?.beatMeters).toBeCloseTo((Math.PI * 1.98) / 2);
    const old = initialP8Motion(v);
    expect(p8GameMotion(old, v, s, 0.99).phase).toBe(0);
    const moved = { ...v, mileage: v.mileage + (Math.PI * 0.99) / 1000 };
    expect(p8GameMotion(old, moved, s, 0.99).phase).toBeCloseTo(
      -v.facing * Math.PI,
    );
  }
});

it('bewegt Gestänge und Deckel an den passenden Fahrzeugteilen', () => {
  const rest = placedS3OParts(),
    moved = placedS3OParts(0, 'model', { rotation: 1, water: 1, sand: 1 });
  for (const id of [
    'connecting-rod:1',
    'coupling-rods:-1',
    'water-lid',
    'sand-lid',
  ]) {
    const key = 's3o:' + id;
    expect(rest.find((p) => p.id === key)).toBeDefined();
    expect(moved.find((p) => p.id === key)).not.toEqual(
      rest.find((p) => p.id === key),
    );
  }
  for (const kind of ['sand', 'coal', 'water'] as const) {
    const [a] = s3ServicePoints(kind, 's3o');
    const parts = placedS3OParts(0, a.part);
    const pos = assemblyAnchor(parts, 's3o:' + a.part, a.id)!;
    expect(pos.x).toBeCloseTo(a.position.x);
    expect(pos.z).toBeCloseTo(a.position.z);
  }
});
