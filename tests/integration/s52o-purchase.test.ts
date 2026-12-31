import { expressPlates, S52O_PLAQUES } from '../../src/rendering/s3-drawing';
import { oldenburgNumber } from '../../src/shared/oldenburg-numbers';
import { classAssignment } from '../../src/simulation/locomotive-assignment';
import { placedS52OParts } from '../../src/rendering/s3-model';
import { S52O, s3ServicePoints } from '../../src/shared/s3-geometry';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { offers } from '../../src/simulation/procurement';
import { level } from '../../src/test-levels/levels/s52o';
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
const model = 'Oldenburgische S 5.2';
it('kauft zwei S 5.2 mit getrennten Dienstnummern und acht Radsätzen', () => {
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
  expect(vs.map((v) => v.number)).toEqual(['S 5.2 · 210', 'S 5.2 · 206']);
  expect(classAssignment(s, model).number).toBe('S 5.2 · 205');
  expect(
    [1, 2, 3, 4, 5, 6].flatMap((n) => [
      oldenburgNumber('s52o', n, 'purchase'),
      oldenburgNumber('s52o', n, 'service'),
    ]),
  ).toEqual(
    [210, 205, 206, 209, 211, 223, 224, 225, 248, 249, 250, 251].map(
      (n) => 'S 5.2 · ' + n,
    ),
  );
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
    [...S52O.tenderAxles, ...S52O.drivers, ...S52O.leading].map(
      (x) => x + S52O.shift,
    ),
  );
  expect(offers().find((o) => o.model === model)).toMatchObject({
    price: 101000,
    upkeep: 50.5,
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
  const rest = placedS52OParts(),
    moved = placedS52OParts(0, 'model', { rotation: 1, water: 1, sand: 1 });
  for (const id of [
    'connecting-rod:1',
    'coupling-rods:-1',
    'water-lid',
    'sand-lid',
  ]) {
    const key = 's52o:' + id;
    expect(rest.find((p) => p.id === key)).toBeDefined();
    expect(moved.find((p) => p.id === key)).not.toEqual(
      rest.find((p) => p.id === key),
    );
  }
  for (const kind of ['sand', 'coal', 'water'] as const) {
    const [a] = s3ServicePoints(kind, 's52o');
    const parts = placedS52OParts(0, a.part);
    const pos = assemblyAnchor(parts, 's52o:' + a.part, a.id)!;
    expect(pos.x).toBeCloseTo(a.position.x);
    expect(pos.z).toBeCloseTo(a.position.z);
  }
});

it('zeigt den Namen Gerda ausschließlich an der 210', () => {
  const signs = (n: number) =>
    expressPlates(S52O_PLAQUES, 'S 5.2 · ' + n).map((p) => p[4]);
  expect(signs(210)).toContainEqual(expect.objectContaining({ text: 'GERDA' }));
  expect(signs(205)).not.toContainEqual(
    expect.objectContaining({ text: 'GERDA' }),
  );
  expect(signs(205)).toContainEqual(expect.objectContaining({ serial: true }));
});
