import { cityPlates } from '../../src/rendering/t11-drawing';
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
import { berggeistAnchors } from '../../src/rendering/svt-model';
import { placedT11MovingParts } from '../../src/rendering/t11-moving-parts';
import { T11_REST } from '../../src/rendering/t11-motion';
const model = 'Sächsische V T';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
it('kauft zwei V T mit getrennten Dienstnummern und drei Radsätzen', () => {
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
  expect(vs.map((v) => v.number)).toEqual(['V T · 616', 'V T · 618']);
  expect(cityNumber('svt', 1, 'service')).toBe('V T · 617');
  expect(plateText('front', vs[1].number)).toContain('618');
  expect(vs[0]).toMatchObject({
    purchaseCost: expect.any(Number),
    operatingCost: expect.any(Number),
    water: 5000,
    fuel: 1500,
  });
  expect(exhaustKind(vs[0])).toBe('tank');
  const wheels = axlesOf(vs[0]);
  expect(wheels).toHaveLength(3);
  const anchors = berggeistAnchors();
  for (const [i, x] of wheels.entries()) {
    expect(x).toBeCloseTo(anchors['wheel:' + i + ':1'].x);
  }
  expect(
    fleetEntries.some((g) => g.variants.some((v) => v.model === model)),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
});
it('füllt die V T mit Wasser, Kohle und Sand an ihren Modellankern', () => {
  const a = berggeistAnchors();
  const pose = { x: 0, y: 0, angle: 0 };
  for (const [get, id] of [
    [waterFillingAnchors, 'water:right'],
    [coalFillingAnchors, 'coal:fill'],
    [sandFillingAnchors, 'sand:center'],
  ] as const) {
    const targets = get(model, pose);
    expect(targets).toHaveLength(get === waterFillingAnchors ? 2 : 1);
    expect(targets[0].position.z).toBeCloseTo(a[id].z);
    expect(targets[0].position.x).toBeCloseTo(a[id].x);
  }
});

it('synchronisiert Schläge und Raddrehung in beiden Ausrichtungen', () => {
  for (const id of ['svt', 'svt-rueckwaerts']) {
    const s = levels()
      .find((l) => l.id === id)!
      .build();
    const v = Object.values(s.vehicles).find((v) => v.model === model)!;
    expect(v.number).toBe(id === 'svt' ? 'V T · 616' : 'V T · 617');
    expect(steamPoints(v).radius).toBe(0.695);
    const eye = vehiclePoses(s).find((p) => p.id === v.id)!;
    const heard = audibleLocos(s, cabEars(eye, 0)).find(
      (sound) => sound.id === v.id,
    );
    expect(heard?.beatsPerTurn).toBe(4);
    expect(heard?.beatMeters).toBeCloseTo((Math.PI * 1.39) / 4);
    const old = initialT11Motion(v);
    expect(t11GameMotion(old, v, s, 0.695).phase).toBe(0);
    const moved = { ...v, mileage: v.mileage + (Math.PI * 0.695) / 1000 };
    expect(t11GameMotion(old, moved, s, 0.695).phase).toBeCloseTo(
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
      'svt',
    );
  const rest = parts(0),
    moving = parts(1);
  for (const id of [
    'wheel:1.63:1:spokes',
    'wheel:-1.36:1:spokes',
    'wheel:0.12:1:spokes',
    'coupling-rod:1',
    'connecting-rod:1',
    'hatch:water:1',
    'hatch:water:-1',
    'hatch:sand:0',
  ]) {
    const part = rest.find((p) => p.id.endsWith(id));
    expect(part).toBeDefined();
    expect(moving.find((p) => p.id.endsWith(id))).not.toEqual(part);
  }
});

it('trägt den Namen Berggeist nur an der 616', () => {
  const name = (number: string) => JSON.stringify(cityPlates('svt', number));
  expect(name('V T · 616')).toContain('BERGGEIST');
  expect(name('V T · 617')).not.toContain('BERGGEIST');
  expect(name('V T · 1616')).not.toContain('BERGGEIST');
});
