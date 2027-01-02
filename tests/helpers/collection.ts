import { expect } from 'vitest';
import type { GameState } from '../../src/shared/types';
import { afterImports } from '../../src/test-levels/levels/region-uebergabe';

export function afterDistrictImports(
  id: 'falkenried' | 'westhafen',
  fixed = true,
) {
  const s = afterImports(id, fixed);
  if (id === 'westhafen') expect(s.transfers.trips).toHaveLength(0);
  return s;
}

export function allVehicles(s: GameState, expected = Object.keys(s.vehicles)) {
  expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(
    expected.toSorted(),
  );
}
