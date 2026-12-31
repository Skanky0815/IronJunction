import { wagonClass } from '../../src/simulation/wagon-classes';
import { it, expect } from 'vitest';
import { saxonN } from '../../src/shared/saxon-n';
import { createGame } from '../../src/simulation/fixed-timetable';
import {
  buyVehicle,
  offerFor,
  purchasedVehicle,
} from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { validateSave } from '../../src/persistence/save';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { isNm, nmPlates } from '../../src/rendering/nm-vehicle';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';

it('trennt das HAFLAG-Fotojahr vom angenommenen Einsatzbeginn', () => {
  const wagon = saxonN.find((n) => n.key === 'saxN22')!;
  expect(wagon.photoYear).toBe(1922);
  expect(wagonClass(wagon.model)).toMatchObject({
    since: 1920,
    assumed: expect.arrayContaining(['Gebaut ab']),
  });
});

it.each(saxonN)(
  'beschafft $number mit Personal und eigener Nummernfolge',
  ({ model, number, inscription }) => {
    const s = createGame();
    expect(offerFor(model)?.suppliers).toEqual(['sachsen']);
    for (let i = 0; i < 2; i++) {
      buyVehicle(s, model, 'sachsen');
      const v = purchasedVehicle(s.purchases.at(-1)!);
      expect(v.number).toBe(parseInt(number, 10) + 2 * i + ' P');
      expect(isNm(v)).toBe(true);
      expect(nmPlates(v.number, v.model)[0].caption?.lines).toEqual([
        inscription,
        v.number,
        'N',
      ]);
      expect(v.brakeCab).toBe(true);
      expect(brakeEquipment(v).handWeight).toBe(10);
      expect(axlesOf(v)).toEqual([-2.25, 2.25]);
      for (const end of [-1, 1] as const) {
        expect(shunterAnchor(v, end)!.x * end).toBeGreaterThan(2);
        expect(vehicleBrakemanParts(v, end).length).toBeGreaterThan(0);
      }
    }
    expect(validateSave(s)).toEqual(s);
  },
);
it.each(saxonN)('öffnet $number bei Be- und Entladung', ({ model }) => {
  const s = cargoDoorState(),
    o = s.orders[0];
  s.vehicles[o.vehicleId].model = model;
  for (const operation of ['load', 'unload'] as const) {
    o.operation = operation;
    expect(cargoDoorStates(s).get(o.vehicleId)?.door).toBe(1);
  }
});
