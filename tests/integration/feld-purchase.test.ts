import { expect, it } from 'vitest';
import { FELD_MODEL } from '../../src/shared/beer-wagon';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { beerAnchors } from '../../src/rendering/beer-wagon-anchors';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { validateSave } from '../../src/persistence/save';

it('liefert zwei Dresdner Bierwagen mit eigenen Nummern und besetzbarem Bremserhaus', () => {
  const s = loadingWorld();
  expect(offerFor(FELD_MODEL)?.suppliers).toEqual(['sachsen']);
  expect(cargoSpec(FELD_MODEL, 'Bier')?.amount).toBe(15);
  for (let i = 0; i < 2; i++)
    applyCommand(s, {
      type: 'buyVehicle',
      model: FELD_MODEL,
      administration: 'sachsen',
    });
  applyCommand(s, { type: 'requestFreight' });
  const cars = [s.vehicles['kauf-1'], s.vehicles['kauf-2']];
  expect(cars.map((v) => v.number)).toEqual(['7249', '7250']);
  for (const v of cars) {
    expect(v).toMatchObject({
      model: FELD_MODEL,
      administration: 'sachsen',
      brakeCab: true,
      length: 8.8,
    });
    expect(brakeEquipment(v).handWeight).toBe(10);
    expect(axlesOf(v)).toEqual([-2, 2]);
    for (const end of [-1, 1] as const) {
      expect(vehicleBrakemanParts(v, end).length).toBeGreaterThan(0);
      expect(shunterAnchor(v, end)?.x).toBeCloseTo(
        beerAnchors(true)['shunter:' + end].x,
      );
    }
  }
  expect(() => validateSave(s)).not.toThrow();
});
