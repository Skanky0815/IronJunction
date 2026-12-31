import { it, expect } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { validateSave } from '../../src/persistence/save';
import { saxonTankNumber, saxonTankTypes } from '../../src/shared/saxon-tanks';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { kesselAnchors, isKessel } from '../../src/rendering/kessel-model';
import { kesselPlates, kesselFinish } from '../../src/rendering/kessel-plate';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import { level, levels } from '../../src/test-levels/levels/saxp';
it.each(saxonTankTypes)(
  'liefert $name mit fortlaufenden Anschriften und passender Bremse',
  ({ key, model, cab, name, number }) => {
    const s = loadingWorld();
    expect(offerFor(model)).toMatchObject({ suppliers: ['sachsen'] });
    for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    const cars = [s.vehicles['kauf-1'], s.vehicles['kauf-2']];
    expect(cars.map((v) => v.number)).toEqual([
      number,
      {
        saxSpirit: '502380 P',
        saxLoebtau: '502379 P',
        saxFeher: '502382 P',
        saxGoerlitz: '502381 P',
        saxDea: '502384 P',
        saxRositz: '502383 P',
        saxKfw: '502386 P',
        saxPaucker: '502385 P',
      }[key],
    ]);
    for (const v of cars) {
      expect(v).toMatchObject({
        model,
        brakeCab: cab,
        capacity: 15,
        administration: 'sachsen',
      });
      expect(isKessel(v)).toBe(true);
      expect(kesselFinish(cab, v.number, v.model).name).toBe(name);
      expect(
        kesselPlates(cab, v.number, v.model).flatMap(
          (p) => p.caption?.lines ?? [],
        ),
      ).toContain(v.number);
      expect(axlesOf(v)).toEqual([-2.25, 2.25]);
      expect(brakeEquipment(v).handWeight).toBe(cab ? 10 : 0);
      for (const end of [-1, 1] as const) {
        expect(shunterAnchor(v, end)).toEqual(
          kesselAnchors(cab)['shunter:' + end],
        );
        expect(vehicleBrakemanParts(v, end).length > 0).toBe(cab);
      }
    }
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  },
);
it('besetzt beim Kesselwagenzug nur das vorhandene Bremserhaus', () => {
  const s = level.build();
  expect(
    trainBrakemen(s, s.consists[0])
      .map((b) => b.vehicleId)
      .filter((id) => id.startsWith('saxp-')),
  ).toEqual(['saxp-1']);
});

it.each([
  [0, 'saxp-3'],
  [1, 'saxp-5'],
  [2, 'saxp-7'],
] as const)(
  'besetzt bei Zugfahrt im Folgezug %i nur den Wagen mit Haus',
  (index, id) => {
    const s = levels()[index].build();
    expect(
      trainBrakemen(s, s.consists[0])
        .map((b) => b.vehicleId)
        .filter((id) => id.startsWith('saxp-')),
    ).toEqual([id]);
  },
);

it('hält die Vorbildnummern bei Folgekäufen frei', () => {
  const numbers = saxonTankTypes.flatMap((t) =>
    Array.from({ length: 500 }, (_, i) => saxonTankNumber(t.key, i + 1)),
  );
  expect(new Set(numbers).size).toBe(numbers.length);
});
