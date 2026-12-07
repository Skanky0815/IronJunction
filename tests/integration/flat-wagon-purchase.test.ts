import { expect, it } from 'vitest';
import { planFreightWagons } from '../../src/simulation/freight-planning';
import { storeState } from '../../src/simulation/economy-state';
import { createWorld } from '../../src/simulation/world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClasses, cargoSpec } from '../../src/simulation/wagon-classes';
import {
  brakeEquipment,
  trainBrakemen,
} from '../../src/simulation/freight-brakes';
import { validateSave } from '../../src/persistence/save';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { isFlatWagonVehicle } from '../../src/rendering/flat-wagon-vehicle';
it.each([
  ['smlpr', 11.5, 9.5, 5200, false],
  ['smlprcab', 12.2, 10.3, 5700, true],
  ['sml', 14.4, 9.5, 5200, false],
] as const)(
  'purchases, delivers and saves %s with correct brake equipment',
  (key, length, weight, price, brakeCab) => {
    const s = createWorld(),
      model = wagonClasses.find((c) => c.key === key)!.model;
    expect(offerFor(model)).toMatchObject({ price, kind: 'wagon' });
    applyCommand(s, { type: 'buyVehicle', model });
    expect(s.purchases).toHaveLength(1);
    applyCommand(s, { type: 'requestFreight' });
    const v = s.vehicles['kauf-1'];
    expect(v).toMatchObject({
      model,
      length,
      weight,
      capacity: 15,
      brakeCab,
      purchaseCost: price,
    });
    expect(isFlatWagonVehicle(v)).toBe(true);
    expect(brakeEquipment(v).handWeight).toBe(brakeCab ? 10 : 0);
    expect(cargoSpec(model, 'Schnittholz')).toMatchObject({
      amount: 14,
      duration: 150,
    });
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    if (!brakeCab) return;
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    c.movementMode = 'train';
    c.offstage = undefined;
    expect(trainBrakemen(s, c).some((m) => m.vehicleId === v.id)).toBe(true);
    expect(
      vehicleBrakemanParts(v, 1).some(
        (p) => p.id === 'personnel:brakeman:head',
      ),
    ).toBe(true);
  },
);

it('includes all three variants in demand-driven timber freight', () => {
  const s = createWorld();
  s.consists = s.consists.filter((c) => c.vehicleIds.includes('lok-01'));
  s.economy.transports = [
    {
      id: 'timber',
      demandId: 'timber',
      from: 'saw',
      to: 'lindenau',
      commodity: 'Schnittholz',
      amount: 140,
      assigned: 0,
      loaded: 0,
      delivered: 0,
      createdAt: s.time,
      cancelled: false,
      status: 'open',
      closedAt: null,
    },
  ];
  storeState(s, 'saw', 'Schnittholz')!.amount = 140;
  const classes = new Set<string>();
  for (let seed = 1; seed <= 30; seed++) {
    s.seed = seed;
    for (const p of planFreightWagons(s, 1, 28, 130))
      classes.add(p.spec.classKey);
  }
  for (const key of ['smlpr', 'smlprcab', 'sml'])
    expect(classes.has(key)).toBe(true);
});
