import { expect, it } from 'vitest';
import { IIC13_GEOMETRY as G } from '../../src/shared/iic13-geometry';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { validateSave } from '../../src/persistence/save';
it('buys and delivers the II c 13 with its brakeman cab', () => {
  const s = loadingWorld();
  expect(offerFor(G.model)).toMatchObject({ price: 6900, upkeep: 2 });
  applyCommand(s, { type: 'buyVehicle', model: G.model });
  applyCommand(s, { type: 'requestFreight' });
  const v = s.vehicles['kauf-1'];
  expect(v).toMatchObject({
    model: G.model,
    length: G.length,
    weight: 12.5,
    capacity: 15,
    brakeCab: true,
  });
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  expect(brakeEquipment(v)).toMatchObject({ axles: 3, handWeight: 10 });
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  c.offstage = undefined;
  c.movementMode = 'train';
  s.freight!.brakemen.push(v.id);
  expect(trainBrakemen(s, c).some((m) => m.vehicleId === v.id)).toBe(true);
  expect(
    vehicleBrakemanParts(v, 1).some((p) => p.id === 'personnel:brakeman:head'),
  ).toBe(true);
});
