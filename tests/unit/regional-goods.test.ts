import { expect, it } from 'vitest';
import { GOE_V, MFFE_X } from '../../src/shared/regional-studies';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { fleetEntries } from '../../src/site/landing/fleet-data';

for (const [model, administration, first, base, hand] of [
  [MFFE_X, 'mecklenburg', 4920, 3.4, 6],
  [GOE_V, 'oldenburg', 16614, 4, 0],
] as const) {
  it(model + ' hat eigene Kaufnummern, Radsätze und Bremsausrüstung', () => {
    expect(offerFor(model)?.suppliers).toEqual([administration]);
    expect(
      fleetEntries.some((e) =>
        e.variants.some((v) => v.model === model && v.purchasable),
      ),
    ).toBe(true);
    for (const serial of [1, 2]) {
      const v = purchasedVehicle({
        model,
        serial,
        id: administration + serial,
        administration,
        pickup: null,
        visit: null,
        time: 0,
      });
      expect(v.number).toBe(String(first + serial - 1));
      expect(axlesOf(v)).toEqual([-base / 2, base / 2]);
      expect(brakeEquipment(v).handWeight).toBe(hand);
      expect(vehicleBrakemanParts(v, 1).length > 0).toBe(hand > 0);
    }
  });
}
