import { it, expect } from 'vitest';
import { mixedKeys, bayMixed, mixedFill } from '../../src/shared/bay-mixed';
import { localDeck } from '../../src/shared/shunter-platforms';
import { placedLocal } from '../../src/rendering/bay-local';
import { localDoors } from '../../src/rendering/bay-local-motion';
import { localSeats } from '../../src/rendering/bay-local-interior';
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
import { cargoSpec } from '../../src/simulation/wagon-classes';

it.each(mixedKeys)(
  '%s nutzt die gewählte Einrichtung und ihre eigenen Anker',
  (key) => {
    const s = createGame(),
      t = bayMixed[key],
      fast = key === 'bayNwl',
      passenger = key === 'bayCig';
    expect(offerFor(t.name)?.suppliers).toEqual(['bayern']);
    buyVehicle(s, t.name, 'bayern');
    const v = orderedVehicle(s, s.purchases.at(-1)!);
    expect(v.number.replaceAll(' ', '')).toBe(t.number.replaceAll(' ', ''));
    expect(axlesOf(v)).toEqual(fast ? [-3.65, 0, 3.65] : [-2.75, 2.75]);
    expect(localSeats(key)).toHaveLength(passenger ? 40 : 0);
    expect(brakeEquipment(v).automaticWeight).toBeGreaterThan(0);
    expect(cargoSpec(t.name, 'Expressgut')).toBeNull();
    expect(cargoSpec(t.name, 'Stückgut')?.amount ?? 0).toBe(
      passenger ? 0 : fast ? 5 : 15,
    );
    const parts = placedLocal(key, 0, false, 0, true),
      a = parts[0].anchors!;
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
    for (const end of [-1, 1] as const) {
      for (const axis of ['x', 'y', 'z'] as const)
        expect(shunterAnchor(v, end)![axis]).toBeCloseTo(
          localDeck(key, end)[axis],
          8,
        );
      expect(vehicleBrakemanParts(v, end).length).toBeGreaterThan(0);
      expect(a['couplingTrigger:' + end].x).toBeCloseTo((end * t.length) / 2);
      expect(!!a['loading:0:' + end]).toBe(!passenger);
      expect(!!a['door:' + end]).toBe(passenger);
    }
    expect(parts.filter((p) => p.id.startsWith('local:parcels:'))).toHaveLength(
      passenger ? 0 : 4,
    );
    expect(validateSave(s)).toEqual(s);
  },
);
it.each(['baywechsel-rampe', 'baywechsel-rampe-gegen'])(
  '%s nutzt nur die Ladeseite und schließt bei Auftragsende',
  (id) => {
    const s = levels()
      .find((l) => l.id === id)!
      .build();
    const doors = cargoDoorStates(s);
    expect(doors.size).toBe(2);
    for (const o of s.orders) {
      const v = s.vehicles[o.vehicleId],
        pose = vehiclePoses(s).find((p) => p.id === v.id)!;
      const side = workerSpot(s, o, pose)!.side * pose.direction * v.facing;
      const cargo = doors.get(v.id)!;
      expect(cargo.doorSide).toBe(side);
      expect(canWorkOrder(v, { ...o, amount: v.capacity + 1 }, s)).toBe(false);
      const key = v.brakeCab ? 'bayNwl' : 'bayNmi';
      const leaves = localDoors(placedLocal(key), {
        door: 0,
        doorSide: 0,
        wheelAngle: 0,
        cargo,
      });
      expect(
        leaves.find((p) => p.id === 'local:load:' + side)!.position.x,
      ).toBeCloseTo(-1.59);
      expect(
        leaves.find((p) => p.id === 'local:load:' + -side)!.position.x,
      ).toBe(0);
      expect(mixedFill(v.model, v.load, v.capacity)).toBeGreaterThan(0);
      expect(mixedFill(v.model, v.load, v.capacity)).toBeLessThan(4);
      expect(mixedFill(v.model, v.capacity, v.capacity)).toBe(4);
    }
    tickCargo(s, Math.max(...s.orders.map((o) => o.duration)));
    for (const order of s.orders) expect(order.phase).toBe('ready');
    expect(cargoDoorStates(s).size).toBe(0);
    for (const o of s.orders) expect(s.vehicles[o.vehicleId].load).toBe(0);
  },
);
