import { expect, it } from 'vitest';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { placedPwPostDoors } from '../../src/rendering/pwpost-model';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';

const pwpost = wagonClasses.find((c) => c.key === 'pwpost')!;

it('opens the PwPost loading doors only while it unloads in the zone', () => {
  const s = cargoDoorState(),
    v = s.vehicles[s.orders[0].vehicleId],
    c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  v.model = pwpost.model;
  expect(cargoDoorStates(s).get(v.id)?.door).toBe(1);
  c.speed = 1;
  expect(cargoDoorStates(s).has(v.id)).toBe(false);
});

it('swings only the leaves on the loading side', () => {
  const closed = placedPwPostDoors(0, 0),
    open = placedPwPostDoors(0, 1, -1);
  for (const p of open) {
    const side = Number(p.id.split(':')[2]);
    const before = closed.find((q) => q.id === p.id)!;
    if (side < 0) expect(p.angle).not.toBeCloseTo(before.angle);
    else expect(p.angle).toBeCloseTo(before.angle);
  }
});
