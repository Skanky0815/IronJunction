import { expect, it } from 'vitest';
import { freightPwTurnState } from '../../src/test-levels/kit-freight';
import { advanceFreight } from '../../src/simulation/freight-phases';
import { locate, vehiclePoses } from '../../src/simulation/track';

it('wendet die Sololok nach dem Abstellen des Pw und gibt die Westfahrt ohne Positionssprung frei', () => {
  const s = freightPwTurnState(),
    f = s.freight!,
    c = s.consists[0];
  const before = vehiclePoses(s).map(({ id, x, y }) => ({ id, x, y }));
  expect(locate(s.network, c.path, c.head).direction).toBe(1);
  advanceFreight(s, f, c);
  expect(locate(s.network, c.path, c.head).direction).toBe(-1);
  expect(c.target).not.toBeNull();
  expect(c.movementMode).toBe('shunt');
  const after = vehiclePoses(s);
  for (const old of before) {
    const current = after.find((p) => p.id === old.id)!;
    expect(current.x).toBeCloseTo(old.x, 8);
    expect(current.y).toBeCloseTo(old.y, 8);
  }
  expect(
    s.consists.find((other) => other.id === 'dienst-pw')!.target,
  ).toBeNull();
  expect(s.reservations.find((r) => r.consistId === c.id)?.mode).toBe('shunt');
});
