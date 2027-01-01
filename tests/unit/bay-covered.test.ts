import { it, expect } from 'vitest';
import { bayCoveredTypes } from '../../src/shared/bay-covered';
import { bayCoveredAnchors } from '../../src/rendering/bay-covered';
import { nmPlates } from '../../src/rendering/nm-vehicle';
import { milkFill } from '../../src/rendering/nm-model';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { createGame } from '../../src/simulation/fixed-timetable';
import {
  buyVehicle,
  orderedVehicle,
  offerFor,
} from '../../src/simulation/procurement';
import { validateSave } from '../../src/persistence/save';
import { levels } from '../../src/test-levels/levels/e2e-pwpost-rampe';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { canWorkOrder } from '../../src/simulation/economy-wagons';
import { tickCargo } from '../../src/simulation/cargo';
import { workerSpot } from '../../src/rendering/world-view-unload-workers';
import { vehiclePoses } from '../../src/simulation/track';

it.each(bayCoveredTypes)(
  '$id bleibt nach dem Kauf eindeutig und rangierbar',
  (t) => {
    const s = createGame();
    expect(offerFor(t.model)?.suppliers).toEqual(['bayern']);
    const numbers = new Set();
    for (let i = 0; i < 2; i++) {
      buyVehicle(s, t.model, 'bayern');
      const v = orderedVehicle(s, s.purchases.at(-1)!);
      numbers.add(v.number);
      if (!i) expect(v.number).toBe(t.number);
      expect(
        nmPlates(v.number, v.model)[0]
          .caption?.lines.join('')
          .replaceAll(' ', ''),
      ).toContain(v.number.replace(' ', ''));
      expect(axlesOf(v)).toEqual([-2.25, 2.25]);
      expect(brakeEquipment(v).automaticWeight).toBeGreaterThan(0);
      expect(brakeEquipment(v).handWeight).toBe(t.cab ? 10 : 0);
      for (const end of [-1, 1] as const) {
        expect(shunterAnchor(v, end)!.x).toBeCloseTo(
          bayCoveredAnchors(t)['shunter:' + end].x,
        );
        expect(vehicleBrakemanParts(v, end).length > 0).toBe(t.cab);
      }
      expect(milkFill({ ...v, cargo: 'Rohmilch', load: 12 })).toBe(3);
      expect(milkFill(v)).toBe(0);
    }
    expect(numbers.size).toBe(2);
    expect(validateSave(s)).toEqual(s);
  },
);
it.each(['baymilch-rampe', 'baymilch-rampe-gegen'])(
  '%s nutzt reale Aufträge und beide Türpositionen',
  (id) => {
    const s = levels()
      .find((l) => l.id === id)!
      .build();
    expect(s.orders).toHaveLength(2);
    const doors = cargoDoorStates(s);
    for (const o of s.orders) {
      const v = s.vehicles[o.vehicleId],
        t = bayCoveredTypes.find((t) => t.model === v.model)!;
      expect(o.phase).toBe('working');
      expect(o.commodity).toBe('Rohmilch');
      expect(canWorkOrder(v, { ...o, amount: 12.1 }, s)).toBe(false);
      expect(
        canWorkOrder(v, { ...o, commodity: 'Seefisch', operation: 'load' }, s),
      ).toBe(false);
      expect(milkFill(v)).toBe(1);
      expect(doors.get(v.id)?.door).toBe(1);
      const pose = vehiclePoses(s).find((p) => p.id === v.id)!;
      const first = workerSpot(s, o, pose)!;
      expect(doors.get(v.id)?.doorSide).toBe(
        first.side * pose.direction * v.facing,
      );
      const second = workerSpot(s, { ...o, remaining: o.duration / 4 }, pose)!;
      expect(Math.abs(first.x - second.x)).toBeCloseTo(t.cab ? 0 : 2.84);
    }
    tickCargo(s, 1200);
    expect(cargoDoorStates(s).size).toBe(0);
    for (const o of s.orders) expect(s.vehicles[o.vehicleId].load).toBe(0);
  },
);
it('belädt nur die bereitgestellten Milchwagen und schließt die Türen', () => {
  const s = levels()
    .find((l) => l.id === 'baymilch-beladen')!
    .build();
  expect(cargoDoorStates(s).size).toBe(2);
  for (const o of s.orders) {
    expect(o.operation).toBe('load');
    expect(s.vehicles[o.vehicleId].load).toBeGreaterThan(0);
  }
  tickCargo(s, 1200);
  expect(cargoDoorStates(s).size).toBe(0);
  for (const o of s.orders) expect(s.vehicles[o.vehicleId].load).toBe(3);
});
