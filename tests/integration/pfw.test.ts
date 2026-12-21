import { throughTrains } from '../../src/levels/network/through-trains';
import { expect, it } from 'vitest';
import { PFW_GEOMETRY as G } from '../../src/shared/pfw-geometry';
import { throughFleet } from '../../src/simulation/through-fleet';
import { offerFor } from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';

it('runs two horse wagons and an ammunition G in the military special', () => {
  const fleet = Object.values(throughFleet(throughTrains.special));
  const horses = fleet.filter((v) => v.model === G.model);
  expect(horses).toHaveLength(2);
  expect(horses.map((v) => v.facing).sort()).toEqual([-1, 1]);
  for (const v of horses) {
    expect(v).toMatchObject({ cargo: 'Pferde', brakeCab: true, length: 10.2 });
    expect(v.number).toMatch(/^Gnfwl /);
    expect(brakeEquipment(v)).toMatchObject({ axles: 3, handWeight: 10 });
    expect(
      vehicleBrakemanParts(v, 1).some(
        (p) => p.id === 'personnel:brakeman:head',
      ),
    ).toBe(true);
  }
  expect(fleet.filter((v) => v.cargo === 'Munition')).toHaveLength(1);
  expect(offerFor(G.model)).toBeNull();
});
