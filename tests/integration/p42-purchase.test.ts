import { it, expect } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { purchasedVehicle } from '../../src/simulation/procurement';
import { p42Models } from '../../src/shared/p42-family';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { validateSave } from '../../src/persistence/save';
import {
  locomotiveClass,
  locomotiveGroup,
} from '../../src/simulation/locomotive-classes';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { passengerDrawing } from '../../src/rendering/p42-liveries';
import { vehicleParts } from '../../src/shared/vehicle-parts';

it.each([
  ['p42m', 'mecklenburg', 16000, ['VII · 204', 'VII · 205']],
  ['p42o', 'oldenburg', 20000, ['P 4.2 · 174', 'P 4.2 · 175']],
] as const)(
  'bestellt und versorgt %s',
  (key, administration, water, numbers) => {
    const model = p42Models[key],
      s = loadingWorld();
    s.ledger.balance = 400000;
    s.ledger.totals.Fracht = 375000;
    for (let i = 0; i < 2; i++)
      applyCommand(s, { type: 'buyVehicle', model, administration });
    const vehicles = s.purchases.map(purchasedVehicle);
    expect(vehicles.map((v) => v.number)).toEqual(numbers);
    expect(locomotiveGroup(locomotiveClass(model)!)).toBe('P');
    for (const v of vehicles)
      expect(v).toMatchObject({ model, administration, water, maxSpeed: 90 });
    expect(validateSave(s)).toEqual(s);
    expect(vehicleParts(model, vehicles[0].length)).toHaveLength(2);
    const [parts] = passengerDrawing(key);
    const tender = parts().find((p) => p.id === 'p42:tender')!;
    const coal = tender.anchors!['tender-coal'];
    const [a] = coalFillingAnchors(model, { x: 0, y: 0, angle: 0 });
    expect(a.position.z).toBe(coal.z);
    expect(a.position.x).toBeCloseTo(tender.position.x + coal.x);
  },
);
it('gruppiert die drei P 4.2 auf der Landingpage', () => {
  const group = fleetEntries.find((g) => g.id === 'p42');
  expect(group?.variants.map((v) => v.model)).toEqual(Object.values(p42Models));
  expect(group?.variants.every((v) => v.purchasable)).toBe(true);
});
