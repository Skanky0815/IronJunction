import {
  t11GameMotion,
  initialT11Motion,
} from '../../src/rendering/t11-game-motion';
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
import { omnibusAnchors } from '../../src/rendering/t0-anchors';
import { placedT11MovingParts } from '../../src/rendering/t11-moving-parts';
import { T11_REST } from '../../src/rendering/t11-motion';
const model = 'Preußische T 0';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
it('kauft zwei T 0 mit getrennten Dienstnummern und zwei Radsätzen', () => {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  for (let i = 0; i < 2; i++)
    applyCommand(s, {
      type: 'buyVehicle',
      model: model,
      administration: 'preussen',
    });
  const vs = s.purchases.map(purchasedVehicle);
  expect(vs.map((v) => v.number)).toEqual(['T 0 · 6001', 'T 0 · 6003']);
  expect(cityNumber('t0', 1, 'service')).toBe('T 0 · 6002');
  expect(plateText('front', vs[1].number)).toContain('6003');
  expect(vs[0]).toMatchObject({
    purchaseCost: expect.any(Number),
    operatingCost: expect.any(Number),
    water: 1500,
    fuel: 500,
  });
  expect(exhaustKind(vs[0])).toBe('tank');
  const wheels = axlesOf(vs[0]);
  expect(wheels).toHaveLength(2);
  const anchors = omnibusAnchors();
  for (const [i, x] of wheels.entries()) {
    expect(x).toBeCloseTo(anchors['wheel:' + i + ':1'].x);
  }
  expect(
    fleetEntries.some((g) => g.variants.some((v) => v.model === model)),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
});
it('füllt die T 0 und beide Sandkästen an ihren Modellankern', () => {
  const a = omnibusAnchors();
  const pose = { x: 0, y: 0, angle: 0 };
  for (const [get, id] of [
    [waterFillingAnchors, 'water:right'],
    [coalFillingAnchors, 'coal:fill'],
    [sandFillingAnchors, 'sand:-1'],
  ] as const) {
    const targets = get(model, pose);
    expect(targets).toHaveLength(get === sandFillingAnchors ? 2 : 1);
    if (get === sandFillingAnchors) {
      expect(targets[1].position.x).toBeCloseTo(a['sand:1'].x);
      expect(targets[1].position.z).toBeCloseTo(a['sand:1'].z);
    }
    expect(targets[0].position.z).toBeCloseTo(a[id].z);
    expect(targets[0].position.x).toBeCloseTo(a[id].x);
  }
});

it('synchronisiert Schläge und Raddrehung in beiden Ausrichtungen', () => {
  for (const id of ['t0', 't0-rueckwaerts']) {
    const s = levels()
      .find((l) => l.id === id)!
      .build();
    const v = Object.values(s.vehicles).find((v) => v.model === model)!;
    expect(v.number).toBe(id === 't0' ? 'T 0 · 6001' : 'T 0 · 6002');
    expect(steamPoints(v).radius).toBe(0.575);
    const eye = vehiclePoses(s).find((p) => p.id === v.id)!;
    const heard = audibleLocos(s, cabEars(eye, 0)).find(
      (sound) => sound.id === v.id,
    );
    expect(heard?.beatMeters).toBeCloseTo((Math.PI * 1.15) / 2);
    const old = initialT11Motion(v);
    expect(t11GameMotion(old, v, s, 0.575).phase).toBe(0);
    const moved = { ...v, mileage: v.mileage + (Math.PI * 0.575) / 1000 };
    expect(t11GameMotion(old, moved, s, 0.575).phase).toBeCloseTo(
      -v.facing * Math.PI,
    );
  }
});

it('bewegt Treibstange und Deckel', () => {
  const parts = (rotation: number) =>
    placedT11MovingParts(
      0,
      { ...T11_REST, rotation, water: rotation, sand: rotation },
      false,
      't0',
    );
  const rest = parts(0),
    moving = parts(1);
  for (const id of ['connecting-rod:1', 'hatch:water:1', 'hatch:sand:-1']) {
    const part = rest.find((p) => p.id.endsWith(id));
    expect(part).toBeDefined();
    expect(moving.find((p) => p.id.endsWith(id))).not.toEqual(part);
  }
});
