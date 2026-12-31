import { it, expect } from 'vitest';
import { saxA1Styles } from '../../src/shared/saxon-a1';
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
import { omkPlate } from '../../src/rendering/omk-lettering';
import { omkVehicleVariant } from '../../src/rendering/omk-vehicle-layout';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';

it.each(saxA1Styles)(
  'beschafft $number mit Personal, Anschriften und versetzten Achsen',
  ({ model, number, cab }) => {
    const s = createGame();
    expect(offerFor(model)?.suppliers).toEqual(['sachsen']);
    for (let i = 0; i < 2; i++) {
      buyVehicle(s, model, 'sachsen');
      const v = purchasedVehicle(s.purchases.at(-1)!);
      const serial = String(Number(number) + 2 * i);
      expect(v.number).toBe('Omk ' + serial);
      expect(v.administration).toBe('sachsen');
      expect(omkPlate(v.administration!, v.number).caption?.lines).toEqual([
        serial,
        'Omk',
      ]);
      expect(v.brakeCab).toBe(cab);
      expect(brakeEquipment(v)).toMatchObject({
        handWeight: 8,
        openStand: !cab,
      });
      expect(omkVehicleVariant({ ...v, load: 15, cargo: 'Kohle' })).toBe(
        cab ? 'cabCoal' : 'platformCoal',
      );
      expect(shunterAnchor(v, 1)?.x).toBeCloseTo(3.45);
      expect(shunterAnchor(v, 1)?.z).toBeCloseTo(1.305);
      expect(shunterAnchor(v, -1)?.x).toBeLessThan(-3.7);
      for (const facing of [-1, 1] as const) {
        expect(vehicleBrakemanParts(v, facing).length).toBeGreaterThan(0);
        expect(axlesOf({ ...v, facing })).toEqual(
          facing === 1 ? [-2.35, 1.65] : [-1.65, 2.35],
        );
      }
    }
    expect(validateSave(s)).toEqual(s);
  },
);
it.each(saxA1Styles)(
  'öffnet die Flügeltüren von $number nur beim Entladen',
  ({ model }) => {
    const s = cargoDoorState(),
      o = s.orders[0];
    s.vehicles[o.vehicleId].model = model;
    o.operation = 'load';
    expect(cargoDoorStates(s).has(o.vehicleId)).toBe(false);
    o.operation = 'unload';
    expect(cargoDoorStates(s).get(o.vehicleId)?.door).toBe(1);
  },
);
