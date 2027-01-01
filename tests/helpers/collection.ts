import { expect } from 'vitest';
import { operatingRegion } from '../../src/levels/regions';
import type { GameState } from '../../src/shared/types';
import { advanceDistrictFreight } from '../../src/simulation/district-freight';
import { startRegion } from '../../src/simulation/region-start';

export function afterDistrictImports(
  id: 'falkenried' | 'westhafen',
  fixed = true,
) {
  const s = startRegion(id, fixed);
  for (const train of s.region!.district!.trains) {
    s.time = train.calls.at(-1)!.time;
    advanceDistrictFreight(s, s);
  }
  expect(s.transfers.trips).toHaveLength(0);
  s.time += operatingRegion(s).distribution.wait + 1;
  advanceDistrictFreight(s, s);
  return s;
}

export function allVehicles(s: GameState, expected = Object.keys(s.vehicles)) {
  expect(s.consists.flatMap((c) => c.vehicleIds).sort()).toEqual(
    expected.toSorted(),
  );
}
