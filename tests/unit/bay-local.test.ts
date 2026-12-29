import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { expect, it } from 'vitest';
import { placedLocal, localCars } from '../../src/rendering/bay-local';
import { POCKET_TRAVEL, pocketCar } from '../../src/rendering/pocket-end-door';
import { partBounds } from '../../src/review/asset-editor/editor-geometry';
import { american } from '../../src/shared/bay-local-spec';
import {
  AISLE_DOORWAY,
  doorLeafWidth,
  LUGGAGE_DOORWAY,
} from '../../src/rendering/hinged-end-door';
import { localDoors } from '../../src/rendering/bay-local-motion';
import { point, transform } from '../../src/rendering/modular/assembly';
import {
  localSeats,
  LOCAL_SEATING,
} from '../../src/rendering/bay-local-interior';
import { wagonVehicle } from '../../src/simulation/wagon-vehicles';
import { wagonClass } from '../../src/simulation/wagon-classes';
import { localDeck } from '../../src/shared/shunter-platforms';

for (const key of [
  'wueBC39',
  'wueC72',
  'wueE',
  'wueE4',
  'ci05',
  'di08',
  'bcl05',
  'cl06a',
  'cl06b',
] as const) {
  const c = localCars[key];
  it(
    key + ' assigns a unique anchor to each passenger seat and both decks',
    () => {
      const a = placedLocal(key)[0].anchors!;
      const seats = localSeats(key);
      expect(new Set(seats.map((s) => s.id)).size).toBe(c.seats);
      for (const seat of seats) expect(a[seat.id]).toEqual(seat.position);
      for (const e of [-1, 1]) {
        expect(a['shunter:' + e]).toEqual(localDeck(key, e));
        expect(a['couplingTrigger:' + e].x).toBe((e * c.length) / 2);
        for (const s of [-1, 1])
          expect(a['boarding:' + e + ':' + s].z).toBe(1.205);
      }
      const v = wagonVehicle(wagonClass(c.name)!, {
        id: key,
        number: c.number,
        owner: 'Bayern',
      });
      if (key === 'wueBC39' || key === 'wueC72') {
        expect(axlesOf(v)).toEqual(
          [-1, 1].flatMap((e) =>
            [-1, 1].map((d) => a['axle:' + e + ':' + d].x),
          ),
        );
        expect(brakeEquipment(v)).toMatchObject({
          axles: 4,
          handWeight: 10,
          openStand: true,
        });
        expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
      }
      if (
        key === 'wueE' ||
        key === 'wueE4' ||
        key === 'ci05' ||
        key === 'di08'
      ) {
        expect(axlesOf(v)).toEqual([-4, 4]);
        expect(brakeEquipment(v)).toMatchObject({
          handWeight: 10,
          openStand: true,
        });
        expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
        expect(a['axle:1'].x).toBe(4);
      }
      expect(LOCAL_SEATING.count(v)).toBe(0);
      expect(
        LOCAL_SEATING.count({ ...v, capacity: c.seats, load: c.seats }),
      ).toBe(c.seats);
      expect(LOCAL_SEATING.parts(v, 2).length).toBeGreaterThan(0);
    },
  );
  it.each([-1, 1])(
    key + ' opens only the platform gates on side %i',
    (side) => {
      for (const yaw of [0, 0.5, Math.PI]) {
        const parts = placedLocal(key, yaw);
        const motion = { door: 1, doorSide: side, wheelAngle: 0 };
        const opened = localDoors(parts, motion);
        expect(opened).toHaveLength(key === 'cl06b' ? 7 : 6);
        for (const p of opened) {
          const original = parts.find((q) => q.id === p.id)!;
          if (p.id.includes(':gate:'))
            expect(p.angle !== original.angle).toBe(p.id.endsWith(':' + side));
          else if (american(key) && p.id !== 'local:service')
            expect(p.position).toEqual(original.position);
          else
            expect(
              Math.hypot(
                p.position.x - original.position.x,
                p.position.y - original.position.y,
              ),
            ).toBeCloseTo(
              p.id === 'local:service'
                ? 0.66
                : pocketCar(key)
                  ? POCKET_TRAVEL
                  : 0.68,
            );
        }
        expect(localDoors(parts, { ...motion, door: 0 })).toEqual(
          parts.filter((p) => opened.some((q) => q.id === p.id)),
        );
      }
    },
  );
}

it('opens the service compartment independently of the platform gates', () => {
  const parts = placedLocal('cl06b');
  const moved = localDoors(parts, {
    door: 0,
    doorSide: 0,
    serviceDoor: 1,
    wheelAngle: 0,
  });
  const changed = moved.filter((p) => {
    const original = parts.find((q) => q.id === p.id)!;
    return (
      p.angle !== original.angle ||
      p.position.x !== original.position.x ||
      p.position.y !== original.position.y
    );
  });
  expect(changed.map((p) => p.id)).toEqual(['local:service']);
});

it.each([
  ['wueGep', LUGGAGE_DOORWAY],
  ['wueBC39', AISLE_DOORWAY],
  ['wueC72', AISLE_DOORWAY],
] as const)('swings the end doors of %s into the car', (key, doorway) => {
  const width = doorLeafWidth(doorway);
  for (const side of [-1, 1])
    for (const yaw of [0, 0.5, Math.PI]) {
      const parts = placedLocal(key, yaw);
      const opened = localDoors(parts, {
        door: 1,
        doorSide: side,
        wheelAngle: 0,
      });
      for (const end of [-1, 1]) {
        const id = 'local:door:' + end;
        const rest = parts.find((p) => p.id === id)!;
        const open = opened.find((p) => p.id === id)!;
        expect(open.position).toEqual(rest.position);
        const tip = transform(point(0, end * width), open.position, open.angle);
        const local = Math.cos(yaw) * tip.x + Math.sin(yaw) * tip.y;
        expect(local * end).toBeCloseTo(localCars[key].half - 0.083 - width);
      }
    }
});

it.each(['bcl05', 'cl06a', 'cl06b'] as const)(
  'keeps the window panes of %s upright in the side walls',
  (key) => {
    const bounds = partBounds(placedLocal(key));
    const { min, max } = bounds.get('local:' + key + ':wall:1')!;
    expect(max.y - min.y).toBeLessThan(0.15);
  },
);
