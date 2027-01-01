import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { expect, it } from 'vitest';
import { privateWagons } from '../../src/shared/private-wagons';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { createGame } from '../../src/simulation/fixed-timetable';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { offerFor } from '../../src/simulation/procurement';
import {
  hasPlatform,
  mountAlong,
  outermost,
} from '../../src/simulation/shunter-uncoupling';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { wagonClass } from '../../src/simulation/wagon-classes';

it.each(privateWagons)(
  '$model uses the right-hand tread for both directions',
  (t) => {
    const s = createGame();
    const c = wagonClass(t.model)!;
    expect(c.suppliers).toEqual(['bayern']);
    expect(offerFor(c.model)).toBeNull();
    const v = wagonVehicle(c, { id: 'tank', number: t.number, owner: t.owner });
    s.vehicles[v.id] = v;
    expect(brakeEquipment(v).handWeight).toBe(t.braked ? 10 : 0);
    expect(brakeEquipment(v).openStand).toBe(t.stand === 'hand');
    expect(hasPlatform(s, v.id)).toBe(true);
    const loco = s.vehicles[s.goods!.locomotiveId];
    for (const facing of [1, -1] as const) {
      v.facing = facing;
      expect(vehicleBrakemanParts(v, facing).length > 0).toBe(t.braked);
      for (const ids of [
        [v.id, loco.id],
        [loco.id, v.id],
      ]) {
        const mount = outermost(s, ids)!;
        const stand = wagonPersonnelAnchor(v, mount.end)!;
        expect(Math.sign(stand.y)).toBe(mount.end);
        const offset = ids[0] === v.id ? 0 : loco.length;
        expect(mountAlong(s, ids, mount)).toBeCloseTo(
          offset + v.length / 2 - stand.x * facing,
          6,
        );
      }
    }
  },
);
