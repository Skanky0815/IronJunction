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
import { G80 } from '../../src/shared/g80-geometry';
import { shortAnchors } from '../../src/rendering/g80-model';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
it('kauft zwei G 8 mit getrennten Dienstnummern und drei Tenderachsen', () => {
  const s = loadingWorld();
  s.ledger.balance = 400000;
  s.ledger.totals.Fracht = 375000;
  for (let i = 0; i < 2; i++)
    applyCommand(s, {
      type: 'buyVehicle',
      model: G80.model,
      administration: 'preussen',
    });
  const vs = s.purchases.map(purchasedVehicle);
  expect(vs.map((v) => v.number)).toEqual(['G 8 · 4114', 'G 8 · 4116']);
  expect(cityNumber('g80', 1, 'service')).toBe('G 8 · 4115');
  expect(plateText('front', vs[1].number)).toContain('4116');
  expect(vs[0]).toMatchObject({
    purchaseCost: 91500,
    operatingCost: 46,
    water: 12000,
    fuel: 5000,
  });
  expect(exhaustKind(vs[0])).toBe('goods');
  expect(axlesOf(vs[0])).toHaveLength(7);
  expect(
    fleetEntries.some((g) => g.variants.some((v) => v.model === G80.model)),
  ).toBe(true);
  expect(validateSave(s)).toEqual(s);
});
it('füllt den 3 T 12 und den einzelnen Sandkasten an ihren Modellankern', () => {
  const a = shortAnchors('model');
  const pose = { x: 0, y: 0, angle: 0 };
  for (const [get, id] of [
    [waterFillingAnchors, 'water:center'],
    [coalFillingAnchors, 'coal:fill'],
    [sandFillingAnchors, 'sand:front'],
  ] as const) {
    const targets = get(G80.model, pose);
    expect(targets).toHaveLength(1);
    expect(targets[0].position.x).toBeCloseTo(a[id].x);
  }
});
