import { expect, it } from 'vitest';
import { GML_GEOMETRY as G } from '../../src/shared/gml-geometry';
import { loadingWorld } from '../../src/test-levels/loading-world';
import { applyCommand } from '../../src/simulation/engine';
import { offerFor } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { validateSave } from '../../src/persistence/save';
import { storeState } from '../../src/simulation/economy-state';
it.each([false, true])(
  'buys and delivers the Gml variant with cab=%s',
  (cab) => {
    const model = cab ? G.cabModel : G.model,
      s = loadingWorld();
    expect(offerFor(model)).toMatchObject({
      price: cab ? 7300 : 6900,
      upkeep: 2,
    });
    applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    const v = s.vehicles['kauf-1'];
    expect(v).toMatchObject({
      model,
      length: cab ? 12.8 : 12.1,
      weight: cab ? 13.3 : 12.5,
      capacity: 15,
      brakeCab: cab,
    });
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
    expect(brakeEquipment(v)).toMatchObject({
      axles: 2,
      handWeight: cab ? 10 : 0,
    });
    const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
    c.offstage = undefined;
    c.movementMode = 'train';
    s.freight!.brakemen.push(v.id);
    expect(trainBrakemen(s, c).some((m) => m.vehicleId === v.id)).toBe(cab);
    expect(
      vehicleBrakemanParts(v, 1).some(
        (p) => p.id === 'personnel:brakeman:head',
      ),
    ).toBe(cab);
  },
);
it.each(['Schnittholz', 'Stückgut'] as const)(
  'selects suitable transfer wagons for %s',
  (commodity) => {
    const timber = commodity === 'Schnittholz';
    const seen = new Set<string>();
    for (let seed = 1; seed <= 30; seed++) {
      const s = loadingWorld();
      s.seed = seed;
      s.consists = s.consists.filter((c) => c.vehicleIds.includes('lok-01'));
      s.economy.transports = [
        {
          id: commodity,
          demandId: commodity,
          from: timber ? 'saw' : 'lindenau',
          to: timber ? 'westhafen' : 'saw',
          commodity,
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
      storeState(s, timber ? 'saw' : 'lindenau', commodity)!.amount = 140;
      applyCommand(s, { type: 'requestFreight' });
      for (const w of s.freight!.wagons) seen.add(w.classKey);
    }
    expect(seen.size).toBeGreaterThan(0);
    if (timber) {
      for (const key of ['g', 'gml', 'gmlcab', 'iic13'])
        expect(seen.has(key)).toBe(false);
    } else expect(seen.has('gml') || seen.has('gmlcab')).toBe(true);
  },
);
