import { expressAnchors } from '../../src/rendering/express-coach-anchors';
import { placedExpressDoors } from '../../src/rendering/express-coach-model';
import { expect, it } from 'vitest';
import { offerFor, purchasedVehicle } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { fleetEntries } from '../../src/site/landing/fleet-data';
import { diningKeys, diningCars } from '../../src/shared/dining-coaches';
import { expressSeatSlots } from '../../src/rendering/express-coach-anchors';
it.each(diningKeys)(
  'beschafft %s mit Speiseraum, Dienstposten und passendem Laufwerk',
  (key) => {
    const c = diningCars[key];
    const buy = (serial: number) =>
      purchasedVehicle({
        model: c.model,
        id: key + serial,
        serial,
        administration: 'preussen',
        pickup: null,
        visit: null,
        time: 0,
      });
    expect(offerFor(c.model)).toBeTruthy();
    const v = buy(1);
    expect(v.number).toContain(c.number);
    expect(buy(2).number).toContain(key === 'wr4u' ? '1884' : '0759');
    expect(v.capacity).toBe(0);
    expect(
      fleetEntries.some((e) =>
        e.variants.some((w) => w.model === v.model && w.purchasable),
      ),
    ).toBe(true);
    expect(axlesOf(v)).toHaveLength(key === 'wr4u' ? 4 : 6);
    expect(brakeEquipment(v).handWeight).toBeGreaterThan(0);
    expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
    expect(
      vehicleEntry(v)
        ?.parts?.(v)
        .some((p) => p.id === 'express:galley'),
    ).toBe(true);
    expect(expressSeatSlots(key)).toHaveLength(key === 'wr4u' ? 40 : 48);
    for (const side of [-1, 1]) {
      expect(expressAnchors(key)['shunter:' + side]).toBeDefined();
      expect(placedExpressDoors(key, 0, 1, side)).not.toEqual(
        placedExpressDoors(key, 0, 0, side),
      );
    }
  },
);
