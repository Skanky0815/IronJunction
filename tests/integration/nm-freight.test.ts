import { expect, it } from 'vitest';
import { nmUnloading } from '../../src/test-levels/levels/e2e-nm';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { planFreightWagons } from '../../src/simulation/freight-planning';
import { stock } from '../../src/simulation/economy-state';
import { tickCargo } from '../../src/simulation/cargo';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';

it.each(['nm', 'fischwagen'])(
  'reserves fish for %s in Westhafen',
  (classKey) => {
    const s = loadingWorld();
    const plans = planFreightWagons(
      s,
      'west',
      10,
      130,
      (t) => t.from === 'westhafen',
      { classKey, maxWagons: 1 },
    );
    expect(plans).toMatchObject([
      {
        spec: { classKey, brakeCab: true },
        amount: 15,
        operation: 'unload',
      },
    ]);
    expect(
      planFreightWagons(s, 1, 20, 500).some(
        (p) => p.spec.classKey === classKey,
      ),
    ).toBe(false);
    expect(stock(s, 'westhafen', 'Seefisch')).toBe(30);
  },
);

it('unloads only on the ramp side and conserves the fish shipment', () => {
  const s = nmUnloading(),
    v = s.vehicles['nm-1'];
  const amount = () => stock(s, 'goodsShed', 'Seefisch');
  expect(cargoDoorStates(s).get(v.id)).toEqual({ door: 1, doorSide: 1 });
  expect(amount() + v.load).toBeCloseTo(15);
  expect(stock(s, 'westhafen', 'Seefisch')).toBeCloseTo(15);
  expect(tickCargo(s, s.orders[0].remaining)).toHaveLength(1);
  expect(amount()).toBeCloseTo(15);
  expect(v.load).toBe(0);
  expect(cargoDoorStates(s).size).toBe(0);
  expect(tickCargo(s, 1)).toEqual([]);
});
