import { expect, it } from 'vitest';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { SSML_GEOMETRY as S } from '../../src/shared/ssml-geometry';
import { offerFor } from '../../src/simulation/procurement';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import { validateSave } from '../../src/persistence/save';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { storeState } from '../../src/simulation/economy-state';
it('buys and delivers the SSml with its accepted dimensions, brake cab and cargo capacity', () => {
  const s = loadingWorld();
  expect(offerFor(S.model)).toMatchObject({ price: 9600, upkeep: 3 });
  applyCommand(s, { type: 'buyVehicle', model: S.model });
  applyCommand(s, { type: 'requestFreight' });
  const v = s.vehicles['kauf-1'];
  expect(v).toMatchObject({
    length: 17.1,
    weight: 17.4,
    capacity: 35,
    brakeCab: true,
  });
  expect(cargoSpec(S.model, 'Schnittholz')).toMatchObject({
    amount: 30,
    duration: 240,
  });
  expect(brakeEquipment(v)).toMatchObject({ handWeight: 10, axles: 4 });
  expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  c.offstage = undefined;
  c.movementMode = 'train';
  s.freight!.brakemen.push(v.id);
  expect(trainBrakemen(s, c).some((m) => m.vehicleId === v.id)).toBe(true);
  expect(
    vehicleBrakemanParts(v, 1).some((p) => p.id === 'personnel:brakeman:head'),
  ).toBe(true);
});
it('uses the SSml in actual demand-driven transfers for timber', () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 30; seed++) {
    const s = loadingWorld();
    s.seed = seed;
    s.consists = s.consists.filter((c) => c.vehicleIds.includes('lok-01'));
    s.economy.transports = [
      {
        id: 'timber',
        demandId: 'timber',
        from: 'saw',
        to: 'lindenau',
        commodity: 'Schnittholz',
        amount: 140,
        assigned: 0,
        loaded: 0,
        delivered: 0,
        createdAt: s.time,
        cancelled: false,
        status: 'open',
        closedAt: null,
      },
    ];
    storeState(s, 'saw', 'Schnittholz')!.amount = 140;
    applyCommand(s, { type: 'requestFreight' });
    for (const w of s.freight!.wagons) seen.add(w.classKey);
  }
  expect(seen.has('ssml')).toBe(true);
});
