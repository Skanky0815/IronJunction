import { level as a18 } from '../../src/test-levels/levels/s5el';
import { S5EL } from '../../src/shared/s5el-geometry';
import { placedS5El } from '../../src/rendering/s3-elsass';
import { level as vonBorries } from '../../src/test-levels/levels/s101b';
import { borries } from '../../src/shared/s101-borries';
import { cityNumber } from '../../src/shared/t11-geometry';
import { level as compound } from '../../src/test-levels/levels/s101el';
import { classAssignment } from '../../src/simulation/locomotive-assignment';
import {
  placedS101El,
  placedBorries,
  placedS3El,
  placedS4El,
} from '../../src/rendering/s3-elsass';
import { S101, S3, s3ServicePoints } from '../../src/shared/s3-geometry';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { offers } from '../../src/simulation/procurement';
import { level } from '../../src/test-levels/levels/s3el';
import {
  p8GameMotion,
  initialP8Motion,
} from '../../src/rendering/p8-game-motion';
import { steamPoints } from '../../src/rendering/steam/steam-points';

import { describe, it, expect } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { validateSave } from '../../src/persistence/save';
import { vehiclePoses } from '../../src/simulation/track';
import { cabEars } from '../../src/ui/sound/sound-ears';
import { audibleLocos, exhaustKind } from '../../src/ui/sound/loco-hearing';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { level as hot } from '../../src/test-levels/levels/s4el';
it('spart die Nummern der Bauart von Borries aus', () => {
  expect(cityNumber('s101el', 3, 'purchase')).toBe('S 10.1 · 1117');
  expect(cityNumber('s101el', 3, 'service')).toBe('S 10.1 · 1300');
});
it('vergibt zwölf von-Borries-Nummern und trennt die Spielreihe', () => {
  for (let i = 0; i < 12; i++)
    expect(
      cityNumber(
        's101b',
        1 + Math.floor(i / 2),
        i % 2 ? 'service' : 'purchase',
      ),
    ).toBe('S 10.1 · ' + (1105 + i));
  expect(cityNumber('s101b', 7, 'purchase')).toBe('S 10.1 · 1200');
});
it('teilt die 54 Nummern der A 18 zwischen Beschaffung und Dienst auf', () => {
  for (let i = 0; i < 54; i++)
    expect(
      cityNumber('s5el', 1 + Math.floor(i / 2), i % 2 ? 'service' : 'purchase'),
    ).toBe('S 5 · ' + (501 + i));
});
describe.each([
  ['S 5', 501, a18, placedS5El, 4],
  ['S 10.1 von Borries', 1105, vonBorries, placedBorries, 4],
  ['S 10.1', 1101, compound, placedS101El, 4],
  ['S 3', 201, level, placedS3El, 2],
  ['S 4', 401, hot, placedS4El, 4],
] as const)('%s', (series, first, scene, placed, beats) => {
  const spec = series.startsWith('S 10.1') ? S101 : first === 501 ? S5EL : S3;
  const family = series.startsWith('S 10.1')
    ? 's101'
    : first === 501
      ? 's51'
      : 's3';
  const model = 'Elsaß-Lothringische ' + series;
  const number = (offset: number) =>
    series.split(' von')[0] + ' · ' + (first + offset);
  it('kauft zwei Loks mit getrennten Dienstnummern und passenden Radsätzen', () => {
    const s = loadingWorld();
    s.ledger.balance = 400000;
    s.ledger.totals.Fracht = 375000;
    for (let i = 0; i < 2; i++)
      applyCommand(s, {
        type: 'buyVehicle',
        model,
        administration: 'elsass',
      });
    const vs = s.purchases.map(purchasedVehicle);
    expect(vs.map((v) => v.number)).toEqual([number(0), number(2)]);
    expect(classAssignment(s, model).number).toBe(number(1));
    expect(vs[0]).toMatchObject({
      purchaseCost: expect.any(Number),
      operatingCost: expect.any(Number),
      water: spec === S101 ? 31500 : first === 501 ? 18000 : 15000,
      fuel: spec === S101 ? 7000 : 5000,
    });
    if (first === 1105) {
      for (const v of vs)
        expect(steamPoints(v).cylinder.x).toBe(borries.cylinder.x);
      expect(
        assemblyAnchor(placed(0, 'engine'), 's101:engine', 'motion:drive-axle')
          ?.x,
      ).toBeCloseTo(S101.drivers[2] + S101.shift - S101.engineCenter);
    }
    expect(exhaustKind(vs[0])).toBe('express');
    const wheels = axlesOf(vs[0]);
    expect(wheels).toHaveLength(spec === S101 ? 9 : first === 501 ? 8 : 7);
    expect(wheels).toEqual(
      [...spec.tenderAxles, ...spec.drivers, ...spec.leading].map(
        (x) => x + spec.shift,
      ),
    );
    expect(offers().find((o) => o.model === model)).toMatchObject({
      price: vs[0].purchaseCost,
      upkeep: vs[0].operatingCost,
      suppliers: ['elsass'],
    });
    expect(
      fleetEntries.some((g) => g.variants.some((v) => v.model === model)),
    ).toBe(true);
    expect(validateSave(s)).toEqual(s);
  });
  it('synchronisiert Schläge und Raddrehung in beiden Ausrichtungen', () => {
    for (const facing of [1, -1] as const) {
      const s = scene.build();
      const v = Object.values(s.vehicles).find((v) => v.model === model)!;
      v.facing = facing;
      expect(steamPoints(v).radius).toBe(0.99);
      const eye = vehiclePoses(s).find((p) => p.id === v.id)!;
      const heard = audibleLocos(s, cabEars(eye, 0)).find(
        (sound) => sound.id === v.id,
      );
      expect(heard?.beatsPerTurn).toBe(beats);
      expect(heard?.beatMeters).toBeCloseTo((Math.PI * 1.98) / beats);
      const old = initialP8Motion(v);
      expect(p8GameMotion(old, v, s, 0.99).phase).toBe(0);
      const moved = { ...v, mileage: v.mileage + (Math.PI * 0.99) / 1000 };
      expect(p8GameMotion(old, moved, s, 0.99).phase).toBeCloseTo(
        -v.facing * Math.PI,
      );
    }
  });

  it('bewegt Gestänge und Deckel an den passenden Fahrzeugteilen', () => {
    const rest = placed(),
      moved = placed(0, 'model', { rotation: 1, water: 1, sand: 1 });
    for (const id of [
      'connecting-rod:1',
      'coupling-rods:-1',
      'water-lid',
      'sand-lid',
    ]) {
      const key = family + ':' + id;
      expect(rest.find((p) => p.id === key)).toBeDefined();
      expect(moved.find((p) => p.id === key)).not.toEqual(
        rest.find((p) => p.id === key),
      );
    }
    for (const kind of ['sand', 'coal', 'water'] as const) {
      const [a] = s3ServicePoints(kind, family, spec);
      const parts = placed(0, a.part);
      const pos = assemblyAnchor(parts, family + ':' + a.part, a.id)!;
      expect(pos.x).toBeCloseTo(a.position.x);
      expect(pos.z).toBeCloseTo(a.position.z);
    }
  });
});
