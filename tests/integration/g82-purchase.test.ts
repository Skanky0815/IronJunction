import {
  g81GameMotion,
  initialG81Motion,
} from '../../src/rendering/g81-game-motion';
import { steamPoints } from '../../src/rendering/steam/steam-points';
import { levels } from '../../src/test-levels/levels/wt5';
import { it, expect } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { cityNumber } from '../../src/shared/t11-geometry';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { validateSave } from '../../src/persistence/save';
import { vehiclePoses } from '../../src/simulation/track';
import { cabEars } from '../../src/ui/sound/sound-ears';
import { audibleLocos, exhaustKind } from '../../src/ui/sound/loco-hearing';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { plateText } from '../../src/rendering/loco-plates';
import { G82 } from '../../src/shared/g9-geometry';
import { g82Anchors } from '../../src/rendering/g82-model';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
it('kauft zwei G 8.2 mit getrennten Dienstnummern und drei Tenderachsen', () => {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  for (let i = 0; i < 2; i++)
    applyCommand(s, {
      type: 'buyVehicle',
      model: G82.model,
      administration: 'preussen',
    });
  const vs = s.purchases.map(purchasedVehicle);
  expect(vs.map((v) => v.number)).toEqual(['G 8.2 · 5354', 'G 8.2 · 5356']);
  expect(cityNumber('g82', 1, 'service')).toBe('G 8.2 · 5355');
  expect(plateText('front', vs[1].number)).toContain('5356');
  expect(vs[0]).toMatchObject({
    purchaseCost: 129000,
    operatingCost: 64.5,
    water: 16500,
    fuel: 7000,
  });
  expect(exhaustKind(vs[0])).toBe('goods');
  const wheels = axlesOf(vs[0]);
  expect(wheels).toHaveLength(8);
  const anchors = g82Anchors('model');
  for (const [i, x] of wheels.entries()) {
    const key = i < 3 ? 'tender:' + i : 'engine:' + (i - 3);
    expect(x).toBeCloseTo(anchors['wheel:' + key + ':1'].x);
  }
  expect(
    fleetEntries.some((g) => g.variants.some((v) => v.model === G82.model)),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
});
it('füllt den 3 T 16,5 und beide Sandkästen an ihren Modellankern', () => {
  const a = g82Anchors('model');
  const pose = { x: 0, y: 0, angle: 0 };
  for (const [get, id] of [
    [waterFillingAnchors, 'water:center'],
    [coalFillingAnchors, 'coal:fill'],
    [sandFillingAnchors, 'sand:rear'],
  ] as const) {
    const targets = get(G82.model, pose);
    expect(targets).toHaveLength(get === sandFillingAnchors ? 2 : 1);
    if (get === sandFillingAnchors) {
      expect(targets[1].position.x).toBeCloseTo(a['sand:front'].x);
      expect(targets[1].position.z).toBeCloseTo(a['sand:front'].z);
    }
    expect(targets[0].position.z).toBeCloseTo(a[id].z);
    expect(targets[0].position.x).toBeCloseTo(a[id].x);
  }
});

it('synchronisiert Schläge und Raddrehung in beiden Ausrichtungen', () => {
  for (const id of ['g82', 'g82-rueckwaerts']) {
    const s = levels()
      .find((l) => l.id === id)!
      .build();
    const v = Object.values(s.vehicles).find((v) => v.model === G82.model)!;
    expect(v.number).toBe(id === 'g82' ? 'G 8.2 · 5354' : 'G 8.2 · 5355');
    expect(steamPoints(v).radius).toBe(G82.radius);
    const eye = vehiclePoses(s).find((p) => p.id === v.id)!;
    const heard = audibleLocos(s, cabEars(eye, 0)).find(
      (sound) => sound.id === v.id,
    );
    expect(heard?.beatMeters).toBeCloseTo((Math.PI * 1.4) / 4);
    const old = initialG81Motion(v);
    expect(g81GameMotion(old, v, s).phase).toBe(0);
    const moved = { ...v, mileage: v.mileage + (Math.PI * G82.radius) / 1000 };
    expect(g81GameMotion(old, moved, s).phase).toBeCloseTo(-v.facing * Math.PI);
  }
});
