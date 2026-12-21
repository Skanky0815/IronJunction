import type { Settlement } from '../levels/scenery';
import { settlementStreets } from './settlement-layout';
export function settlementAreas(plan: Settlement) {
  return [
    ...settlementStreets(plan).map((outline) => ({
      kind: 'track' as const,
      outline,
    })),
    ...(plan.meadows ?? []).map((outline) => ({
      kind: 'meadow' as const,
      outline,
    })),
  ];
}
