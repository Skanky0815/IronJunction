import { settleShunter } from '../helpers/uncouple';
import { wagonCurve } from '../helpers/wagon-levels';
import { vehiclePoses } from '../../src/simulation/track';
import { expect, it } from 'vitest';
import { applyCommand } from '../../src/simulation/engine';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { offerFor } from '../../src/simulation/procurement';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { validateSave } from '../../src/persistence/save';
import { isHrmzVehicle } from '../../src/rendering/hrmz-vehicle';
it.each([
  ['bay339', 17.648, 12.8, 7000, false],
  ['bay339cab', 18.048, 13.85, 7600, true],
  ['hh', 18.6, 19, 10500, false],
  ['hhcab', 19.33, 19.5, 10700, true],
] as const)(
  'purchases and delivers %s as one complete load-bearing unit',
  (key, length, weight, price, brakeCab) => {
    const s = loadingWorld(),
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
      capacity: key.startsWith('bay') ? 20 : 30,
      brakeCab,
      purchaseCost: price,
    });
    if (key.startsWith('bay')) {
      expect(v.administration).toBe('bayern');
      expect(v.number).toBe(
        brakeCab ? 'Re 72 051 / Re 72 101' : 'Re 72 001 / Re 72 101',
      );
    }
    expect(isHrmzVehicle(v)).toBe(true);
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    expect(c.vehicleIds.filter((id) => id === v.id)).toHaveLength(1);
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  },
);
it('splits and rejoins only between complete units without moving stock or breaking a load', () => {
  const { s, c } = wagonCurve('wagen-hrmz');
  const before = vehiclePoses(s),
    count = s.consists.length;
  applyCommand(s, { type: 'split', consistId: c.id, after: 2 });
  settleShunter(s);
  expect(s.consists).toHaveLength(count + 1);
  expect(s.consists.slice(-2).map((c) => c.vehicleIds.length)).toEqual([2, 1]);
  applyCommand(s, { type: 'couple', consistId: c.id, at: 'rear' });
  settleShunter(s);
  expect(s.consists).toHaveLength(count);
  expect(c.vehicleIds).toHaveLength(3);
  for (const p of before) {
    const after = vehiclePoses(s).find((q) => q.id === p.id)!;
    expect(Math.hypot(after.x - p.x, after.y - p.y)).toBeLessThan(0.001);
  }
});
