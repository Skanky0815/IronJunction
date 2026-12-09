import { wagonLevel } from '../../src/test-levels/levels/wagen';
import { CURVE_CONSIST } from '../../src/test-levels/kit-wagon-layout';

export function wagonCurve(id: string) {
  const s = wagonLevel(id).build();
  const c = s.consists.find((c) => c.id === CURVE_CONSIST)!;
  return { s, c, vehicles: c.vehicleIds.map((id) => s.vehicles[id]) };
}
