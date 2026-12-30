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
import { exhaustKind } from '../../src/ui/sound/loco-hearing';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { plateText } from '../../src/rendering/loco-plates';
import { G71 } from '../../src/shared/g9-geometry';
import { g9Anchors } from '../../src/rendering/g9-model';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
it('kauft zwei G 7.1 mit getrennten Dienstnummern und drei Tenderachsen', () => {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  for (let i = 0; i < 2; i++)
    applyCommand(s, {
      type: 'buyVehicle',
      model: G71.model,
      administration: 'preussen',
    });
  const vs = s.purchases.map(purchasedVehicle);
  expect(vs.map((v) => v.number)).toEqual(['G 7.1 · 4419', 'G 7.1 · 4421']);
  expect(cityNumber('g71', 1, 'service')).toBe('G 7.1 · 4420');
  expect(plateText('front', vs[1].number)).toContain('4421');
  expect(vs[0]).toMatchObject({
    purchaseCost: 85500,
    operatingCost: 43,
    water: 12000,
    fuel: 5000,
  });
  expect(exhaustKind(vs[0])).toBe('goods');
  expect(axlesOf(vs[0])).toHaveLength(7);
  expect(
    fleetEntries.some((g) => g.variants.some((v) => v.model === G71.model)),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
});
it('füllt den 3 T 12 und den einzelnen Sandkasten an ihren Modellankern', () => {
  const a = g9Anchors('model', G71);
  const pose = { x: 0, y: 0, angle: 0 };
  for (const [get, id] of [
    [waterFillingAnchors, 'water:center'],
    [coalFillingAnchors, 'coal:fill'],
    [sandFillingAnchors, 'sand:front'],
  ] as const) {
    const targets = get(G71.model, pose);
    expect(targets).toHaveLength(1);
    expect(targets[0].position.z).toBeCloseTo(a[id].z);
    expect(targets[0].position.x).toBeCloseTo(a[id].x);
  }
});

it('synchronisiert Schläge und Raddrehung in beiden Ausrichtungen', () => {
  for (const id of ['g71', 'g71-rueckwaerts']) {
    const s = levels()
      .find((l) => l.id === id)!
      .build();
    const v = Object.values(s.vehicles).find((v) => v.model === G71.model)!;
    expect(v.number).toBe(id === 'g71' ? 'G 7.1 · 4419' : 'G 7.1 · 4420');
    expect(steamPoints(v).radius).toBe(G71.radius);
    const old = initialG81Motion(v);
    expect(g81GameMotion(old, v, s).phase).toBe(0);
    const moved = { ...v, mileage: v.mileage + (Math.PI * G71.radius) / 1000 };
    expect(g81GameMotion(old, moved, s).phase).toBeCloseTo(-v.facing * Math.PI);
  }
});
