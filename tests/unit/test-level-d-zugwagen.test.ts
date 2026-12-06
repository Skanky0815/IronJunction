import { expect, it } from 'vitest';
import { level } from '../../src/test-levels/levels/d-zugwagen';

it('parks the four corridor coaches as a paused train', () => {
  const s = level.build();
  const [train] = s.consists;
  expect(s.paused).toBe(true);
  expect(train.movementMode).toBe('train');
  expect(train.vehicleIds.map((id) => s.vehicles[id].number)).toEqual([
    expect.stringContaining('T 3'),
    'K.P.E.V. C4ü 43101',
    expect.stringContaining('BC4ü'),
    expect.stringContaining('AB4ü'),
    expect.stringContaining('B4ü'),
  ]);
  const coaches = train.vehicleIds.slice(1).map((id) => s.vehicles[id]);
  expect(coaches.map((v) => v.facing)).toEqual([1, -1, 1, -1]);
  expect(coaches.every((v) => v.cargo === 'Reisende' && v.load === 3)).toBe(
    true,
  );
});
