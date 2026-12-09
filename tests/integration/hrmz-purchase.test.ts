import { level } from '../../src/test-levels/levels/e2e-hrmz-kurve';
import { vehiclePoses } from '../../src/simulation/track';
import { expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { createWorld } from '../../src/simulation/world';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';
import { isHrmzVehicle } from '../../src/rendering/hrmz-vehicle';
it.each([
  ['hh', 18.6, 19, 10500, false],
  ['hhcab', 19.33, 19.5, 10700, true],
] as const)(
  'purchases and delivers %s as one complete load-bearing unit',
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
      capacity: 30,
      brakeCab,
      purchaseCost: price,
    });
    expect(isHrmzVehicle(v)).toBe(true);
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    expect(c.vehicleIds.filter((id) => id === v.id)).toHaveLength(1);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  },
);
it('splits and rejoins only between complete units without moving stock or breaking a load', () => {
  const s = level.build(),
    c = s.consists[0];
  const before = vehiclePoses(s);
  applyCommand(s, { type: 'split', consistId: c.id, after: 3 });
  expect(s.consists).toHaveLength(2);
  expect(s.consists.map((c) => c.vehicleIds.length)).toEqual([3, 4]);
  applyCommand(s, { type: 'couple', consistId: c.id, at: 'rear' });
  expect(s.consists).toHaveLength(1);
  expect(c.vehicleIds).toHaveLength(7);
  for (const p of before) {
    const after = vehiclePoses(s).find((q) => q.id === p.id)!;
    expect(Math.hypot(after.x - p.x, after.y - p.y)).toBeLessThan(0.001);
  }
});
