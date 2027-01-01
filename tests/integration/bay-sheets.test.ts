import { it, expect } from 'vitest';
import { sheetKeys, baySheetWagon } from '../../src/review/bay-sheets';
import { baySheetNumber } from '../../src/simulation/wagon-classes-bay-sheets';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { validateSave } from '../../src/persistence/save';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import {
  mountAlong,
  hasPlatform,
} from '../../src/simulation/shunter-uncoupling';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import {
  flatWagonAnchors,
  placedFlatWagon,
} from '../../src/rendering/flat-wagon-model';
import { flatWagonLoad } from '../../src/rendering/flat-wagon-vehicle';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';

it.each(sheetKeys)(
  '%s wird mit passender Bremse, Nummer und Ladung geliefert',
  (key) => {
    const s = loadingWorld(),
      gl = key.startsWith('bay258'),
      cab = key.endsWith('-cab');
    const sample = baySheetWagon(key, gl ? 'crates' : 'cattle');
    const { model } = sample;
    expect(offerFor(model)?.suppliers).toEqual(['bayern']);
    for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    const v = s.vehicles['kauf-1'];
    expect(v).toMatchObject({
      model,
      number: sample.number,
      brakeCab: cab,
      capacity: gl ? 10 : 15,
    });
    expect(v.number).not.toEqual(s.vehicles['kauf-2'].number);
    expect(brakeEquipment(v).handWeight).toBe(cab ? 10 : 0);
    expect(vehicleBrakemanParts(v, 1).length > 0).toBe(cab);
    expect(cargoSpec(model, gl ? 'Stückgut' : 'Vieh')?.amount).toBe(v.capacity);
    expect(cargoSpec(model, 'Kohle')).toBeFalsy();
    expect(flatWagonLoad(sample)).toBe(gl ? 'crates' : 'cattle');
    expect(placedFlatWagon(key, flatWagonLoad(sample)).length).toBeGreaterThan(
      placedFlatWagon(key, 'empty').length,
    );
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  },
);
it.each(sheetKeys)(
  '%s hält Rangierer, Kupplungen und Schlusstafeln an ihren Ankern',
  (key) => {
    const s = loadingWorld(),
      v = baySheetWagon(key),
      a = flatWagonAnchors(key);
    s.vehicles[v.id] = v;
    expect(hasPlatform(s, v.id)).toBe(true);
    for (const end of [-1, 1] as const) {
      expect(a['couplingTrigger:' + end].x).toBeCloseTo((end * v.length) / 2);
      expect(vehicleTailAnchors(v, end).upper).toHaveLength(2);
      expect(shunterAnchor(v, end)?.x).toBeCloseTo(a['shunter:' + end].x);
      for (const facing of [-1, 1] as const) {
        s.vehicles[v.id].facing = facing;
        expect(
          mountAlong(s, [v.id], { id: v.id, index: 0, end, y: 1, side: 1 }),
        ).toBeCloseTo(v.length / 2 - facing * a['shunter:' + end].x);
      }
    }
  },
);
it('überspringt die jeweils andere Augsburger Nummernserie', () => {
  expect(baySheetNumber('bay301', 13)).toBe('48 726');
  expect(baySheetNumber('bay301cab', 14)).toBe('48 738');
});
