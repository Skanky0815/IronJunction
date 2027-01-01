import { fishUnloading } from '../../src/test-levels/levels/e2e-nm';
import { tickCargo } from '../../src/simulation/cargo';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { stock } from '../../src/simulation/economy-state';
import { it, expect } from 'vitest';
import { mffeKeys, mffeWagon } from '../../src/review/mffe';
import { visibleFreight } from '../../src/rendering/visible-freight';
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

it.each(mffeKeys)(
  '%s wird mit passender Bremse, Nummer und Ladung geliefert',
  (key) => {
    const s = loadingWorld(),
      gl = key.startsWith('mffeg'),
      cab = key.endsWith('-cab');
    const sample = mffeWagon(key, gl ? 'crates' : 'fish');
    const { model } = sample;
    expect(offerFor(model)?.suppliers).toEqual(['mecklenburg']);
    for (let i = 0; i < 2; i++) applyCommand(s, { type: 'buyVehicle', model });
    applyCommand(s, { type: 'requestFreight' });
    const v = s.vehicles['kauf-1'];
    expect(v).toMatchObject({
      model,
      number: sample.number,
      brakeCab: cab,
      capacity: 15,
    });
    expect(v.number).not.toEqual(s.vehicles['kauf-2'].number);
    expect(brakeEquipment(v).handWeight).toBe(cab ? 10 : 0);
    expect(vehicleBrakemanParts(v, 1).length > 0).toBe(cab);
    expect(cargoSpec(model, gl ? 'Stückgut' : 'Seefisch')?.amount).toBe(
      v.capacity,
    );
    expect(cargoSpec(model, 'Kohle')).toBeFalsy();
    expect(flatWagonLoad(sample)).toMatchObject({
      goods: gl ? 'crates' : 'fish',
      fill: 1,
    });
    expect(visibleFreight('flat-wagon', sample, 0).load).toBe(0);
    expect(visibleFreight('flat-wagon', sample, 1).load).toBe(15);
    expect(cargoSpec(model, 'Bier')).toBeFalsy();
    expect(cargoSpec(model, 'Rohmilch')?.amount).toBe(gl ? undefined : 12);
    expect(placedFlatWagon(key, flatWagonLoad(sample)).length).toBeGreaterThan(
      placedFlatWagon(key, 'empty').length,
    );
    expect(validateSave(JSON.parse(JSON.stringify(s)))).toEqual(s);
  },
);
it.each(mffeKeys)(
  '%s hält Rangierer, Kupplungen und Schlusstafeln an ihren Ankern',
  (key) => {
    const s = loadingWorld(),
      v = mffeWagon(key),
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

it.each(mffeKeys)('%s öffnet nur die Ladeseite und zeigt Teilmengen', (key) => {
  const v = mffeWagon(key, key.startsWith('mffen') ? 'milk' : 'potatoes');
  const full = flatWagonLoad(v);
  const half = flatWagonLoad({ ...v, load: v.load / 2 });
  expect(half).toMatchObject({ fill: 0.5 });
  const parts = placedFlatWagon(key, half, 0, 1, -1);
  expect(parts.flatMap((p) => p.shapes).length).toBeLessThan(
    placedFlatWagon(key, full).flatMap((p) => p.shapes).length,
  );
  const anchors = flatWagonAnchors(key);
  for (const d of [-1, 1]) {
    const anchor = anchors['load:' + d];
    expect(anchor.z).toBeCloseTo(1.2);
    expect(anchor.y).toBeCloseTo(d * 1.375);
    expect(
      parts.find((p) => p.id === 'flat:mffe:door:' + d)?.position.x,
    ).toBeCloseTo(anchor.x + (d === -1 ? -1.63 : 0));
  }
});

it.each(['mffen', 'mffen-cab'] as const)(
  '%s entlädt in beiden Ausrichtungen an der Rampe',
  (key) => {
    for (const facing of [-1, 1] as const) {
      const v = { ...mffeWagon(key), facing };
      const s = fishUnloading(v);
      const total = () =>
        stock(s, 'goodsShed', 'Seefisch') + s.vehicles[v.id].load;
      expect(cargoDoorStates(s).get(v.id)).toEqual({
        door: 1,
        doorSide: facing,
      });
      expect(total()).toBeCloseTo(15);
      expect(tickCargo(s, s.orders[0].remaining)).toHaveLength(1);
      expect(total()).toBeCloseTo(15);
      expect(s.vehicles[v.id].load).toBe(0);
      expect(cargoDoorStates(s).size).toBe(0);
    }
  },
);
