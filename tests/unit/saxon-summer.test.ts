import { it, expect } from 'vitest';
import { summerCars } from '../../src/shared/saxon-summer';
import { createGame } from '../../src/simulation/fixed-timetable';
import {
  offerFor,
  buyVehicle,
  purchasedVehicle,
} from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { validateSave } from '../../src/persistence/save';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';

it.each(Object.values(summerCars))(
  'beschafft $name mit eigener Nummernfolge, Personal und Achssound',
  ({ name, number }) => {
    const s = createGame();
    expect(offerFor(name)?.suppliers).toEqual(['sachsen']);
    for (let i = 0; i < 2; i++) {
      buyVehicle(s, name, 'sachsen');
      const v = purchasedVehicle(s.purchases.at(-1)!);
      expect(v.number).toBe(name + ' ' + (Number(number) + i * 2));
      expect(brakeEquipment(v).openStand).toBe(true);
      for (const facing of [-1, 1] as const) {
        expect(shunterAnchor(v, facing)?.z).toBeCloseTo(1.205);
        expect(vehicleBrakemanParts(v, facing).length).toBeGreaterThan(0);
        expect(axlesOf({ ...v, facing })).toEqual([-2, 2]);
      }
    }
    expect(validateSave(s)).toEqual(s);
  },
);
