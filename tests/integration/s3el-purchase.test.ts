import { classAssignment } from '../../src/simulation/locomotive-assignment';
import { placedS3El, placedS4El } from '../../src/rendering/s3-elsass';
import { S3, s3ServicePoints } from '../../src/shared/s3-geometry';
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
describe.each([
  ['S 3', 201, level, placedS3El, 2],
  ['S 4', 401, hot, placedS4El, 4],
] as const)('%s', (series, first, scene, placed, beats) => {
  const model = 'Elsaß-Lothringische ' + series;
  const number = (offset: number) => series + ' · ' + (first + offset);
  it('kauft zwei Loks mit getrennten Dienstnummern und sieben Radsätzen', () => {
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
      water: 15000,
      fuel: 5000,
    });
    expect(exhaustKind(vs[0])).toBe('express');
    const wheels = axlesOf(vs[0]);
    expect(wheels).toHaveLength(7);
    expect(wheels).toEqual(
      [...S3.tenderAxles, ...S3.drivers, ...S3.leading].map(
        (x) => x + S3.shift,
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
      const key = 's3:' + id;
      expect(rest.find((p) => p.id === key)).toBeDefined();
      expect(moved.find((p) => p.id === key)).not.toEqual(
        rest.find((p) => p.id === key),
      );
    }
    for (const kind of ['sand', 'coal', 'water'] as const) {
      const [a] = s3ServicePoints(kind, 's3');
      const parts = placed(0, a.part);
      const pos = assemblyAnchor(parts, 's3:' + a.part, a.id)!;
      expect(pos.x).toBeCloseTo(a.position.x);
      expect(pos.z).toBeCloseTo(a.position.z);
    }
  });
});
