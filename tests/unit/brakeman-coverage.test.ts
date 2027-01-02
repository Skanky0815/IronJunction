import { it, expect } from 'vitest';
import { wagonClasses } from '../../src/simulation/wagon-classes';
import { beerClass, esslingenClass } from '../../src/simulation/beer-class';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import {
  standardVariant,
  wagonVariantOptions,
} from '../../src/simulation/vehicle-variants';
import {
  brakeEquipment,
  servedBrake,
} from '../../src/simulation/freight-brakes';
import { availableBrakemen } from '../../src/simulation/transfer-formation';
import { createWorld } from '../../src/simulation/world';
import { vehicleEntry } from '../../src/rendering/vehicle-catalog';
import {
  brakeCabMount,
  openBrakemanMount,
} from '../../src/rendering/brake-cab-interior';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';

const wagons = [...wagonClasses, beerClass, esslingenClass].flatMap((c) =>
  wagonVariantOptions(c).brakeCab.map((brakeCab) => {
    const id = c.key + (brakeCab ? '-haus' : '');
    return wagonVehicle(
      c,
      { id, number: id, owner: 'Test' },
      { ...standardVariant, brakeCab },
    );
  }),
);

it('bietet bei der Übergabe genau die tatsächlich besetzbaren Handbremsen an', () => {
  const s = createWorld();
  const vehicleIds = wagons.map((v) => v.id);
  for (const v of wagons) s.vehicles[v.id] = v;
  const available = new Set(availableBrakemen(s, { vehicleIds }));
  for (const v of wagons) {
    const parts = vehicleEntry(v)?.parts?.(v) ?? [];
    const mount = brakeCabMount(parts) ?? openBrakemanMount(parts);
    const eq = brakeEquipment(v);
    if (v.brakeCab || eq.openStand) expect(mount, v.id).not.toBeNull();
    expect(available.has(v.id), v.id).toBe(!!mount);
    expect(servedBrake(v, []), v.id).toBe(eq.automaticWeight);
    expect(servedBrake(v, [v.id]) - servedBrake(v, []), v.id).toBeCloseTo(
      eq.handWeight,
    );
    for (const toward of [1, -1] as const) {
      const crew = vehicleBrakemanParts(v, toward);
      expect(crew.length > 0, v.id).toBe(!!mount);
      if (mount) {
        expect(
          crew.every((p) =>
            Number.isFinite(
              p.position.x + p.position.y + p.position.z + p.angle,
            ),
          ),
          v.id,
        ).toBe(true);
        expect(Math.abs(mount.position.x), v.id).toBeLessThan(v.length / 2);
      }
    }
  }
});

it.each([
  'nm',
  'kessel',
  'post',
  'bierwagen',
  'esslingen',
  'bcl05',
  'cl06a',
  'cl06b',
])('besetzt den Bremserplatz am %s', (key) => {
  const v =
    wagons.find((w) => w.id === key + '-haus') ??
    wagons.find((w) => w.id === key)!;
  expect(brakeEquipment(v)).toMatchObject({
    handWeight: 10,
    openStand: !v.brakeCab,
  });
});
