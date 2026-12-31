import { badenWideCar, baden99Car } from '../../src/shared/baden-local';
import { bridgeParts } from '../../src/rendering/local-gangway';
import { earlyCar } from '../../src/shared/wue-early';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { expect, it } from 'vitest';
import { placedLocal, localCars } from '../../src/rendering/bay-local';
import { POCKET_TRAVEL, pocketCar } from '../../src/rendering/pocket-end-door';
import { partBounds } from '../../src/review/asset-editor/editor-geometry';
import { hingedLocal } from '../../src/shared/bay-local-spec';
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
  'wueA',
  'wueB',
  'wueBOlive',
  'wueC',
  'wueCIV',
  'wueBC39',
  'badABBi96',
  'badCCi97',
  'badABBi99',
  'badABBi03',
  'badABCCi02',
  'badCCi99',
  'badCCi02',
  'wueC72',
  'wueE',
  'wueE4',
  'badBCi95',
  'badBi98',
  'badBi12',
  'saxSummer',
  'saxFourth',
  'badCid87',
  'badCi92',
  'badCi10',
  'badCi01',
  'badBCi11',
  'badDi11',
  'prABi96M',
  'prABi96V',
  'prDi91',
  'prDi94',
  'prBCi91',
  'prBCi91V',
  'prABi91',
  'prCi91',
  'prBCi86',
  'prCi86',
  'prCi86b',
  'prDi86',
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
      if (
        earlyCar(key) ||
        key === 'wueBC39' ||
        key === 'wueC72' ||
        key === 'badABBi96' ||
        key === 'badCCi97' ||
        badenWideCar(key) ||
        baden99Car(key)
      ) {
        if (key === 'badABBi96' || key === 'badCCi97')
          expect(axlesOf(v)).toEqual([-7, -4.5, 4.5, 7]);
        if (baden99Car(key))
          expect(axlesOf(v)).toEqual([-6.75, -4.25, 4.25, 6.75]);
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
        key === 'badBCi95' ||
        key === 'badBi98' ||
        key === 'badBi12' ||
        key === 'saxSummer' ||
        key === 'saxFourth' ||
        key === 'badCid87' ||
        key === 'badCi92' ||
        key === 'badCi10' ||
        key === 'badCi01' ||
        key === 'badBCi11' ||
        key === 'badDi11' ||
        key.startsWith('pr') ||
        key === 'ci05' ||
        key === 'di08'
      ) {
        const offset =
          key === 'badBCi95' || key === 'badBi98'
            ? 3.7
            : key === 'badCi92' || key.startsWith('prABi96')
              ? 3.25
              : key.includes('91') || key === 'prDi94' || key === 'badCid87'
                ? 2.75
                : key.startsWith('pr') || key.startsWith('sax')
                  ? 2
                  : 4;
        expect(axlesOf(v)).toEqual([-offset, offset]);
        expect(brakeEquipment(v)).toMatchObject({
          handWeight: 10,
          openStand: true,
        });
        expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
        expect(a['axle:1'].x).toBe(offset);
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
          else if (hingedLocal(key) && p.id !== 'local:service')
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
  ['badBCi95', AISLE_DOORWAY],
  ['badBi98', AISLE_DOORWAY],
  ['badBi12', AISLE_DOORWAY],
  ['saxSummer', AISLE_DOORWAY],
  ['saxFourth', AISLE_DOORWAY],
  ['badCid87', AISLE_DOORWAY],
  ['badCi92', AISLE_DOORWAY],
  ['badCi10', AISLE_DOORWAY],
  ['badCi01', AISLE_DOORWAY],
  ['badBCi11', AISLE_DOORWAY],
  ['badDi11', AISLE_DOORWAY],
  ['prABi96M', AISLE_DOORWAY],
  ['prABi96V', AISLE_DOORWAY],
  ['prDi91', AISLE_DOORWAY],
  ['prDi94', AISLE_DOORWAY],
  ['prBCi91', AISLE_DOORWAY],
  ['prBCi91V', AISLE_DOORWAY],
  ['prABi91', AISLE_DOORWAY],
  ['prCi91', AISLE_DOORWAY],
  ['prBCi86', AISLE_DOORWAY],
  ['prCi86', AISLE_DOORWAY],
  ['prCi86b', AISLE_DOORWAY],
  ['prDi86', AISLE_DOORWAY],
  ['wueA', AISLE_DOORWAY],
  ['wueB', AISLE_DOORWAY],
  ['wueBOlive', AISLE_DOORWAY],
  ['wueC', AISLE_DOORWAY],
  ['wueCIV', AISLE_DOORWAY],
  ['wueBC39', AISLE_DOORWAY],
  ['badABBi96', AISLE_DOORWAY],
  ['badCCi97', AISLE_DOORWAY],
  ['badABBi99', AISLE_DOORWAY],
  ['badABBi03', AISLE_DOORWAY],
  ['badABCCi02', AISLE_DOORWAY],
  ['badCCi99', AISLE_DOORWAY],
  ['badCCi02', AISLE_DOORWAY],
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

it.each([-1, 1])(
  'guards both sides of the deployed bridge at end %i',
  (end) => {
    const parts = placedLocal('badBi12');
    const folded = bridgeParts(parts);
    const link = { seam: point(end * 6.83, 0.07), angle: 0.06 };
    const open = bridgeParts(parts, { [end]: link });
    expect(open.find((p) => p.id === 'local:bridge:' + -end)).toEqual(
      folded.find((p) => p.id === 'local:bridge:' + -end),
    );
    const deck = open.find((p) => p.id === 'local:bridge:' + end)!;
    for (const y of [-0.39, 0.39]) {
      const rail = deck.shapes.find(
        (q) => q.kind === 'tube' && q.from.y === y && q.from.z === 2.1,
      );
      if (rail?.kind !== 'tube') throw Error('missing handrail');
      const tip = transform(rail.to, deck.position, deck.angle);
      const target = transform(point(0, y, 2.1), link.seam, link.angle);
      expect(tip.x).toBeCloseTo(target.x);
      expect(tip.y).toBeCloseTo(target.y);
    }
  },
);

it.each(['prPPost86', 'prPwi99'] as const)(
  'uses the correct loading side, steps and axles of %s',
  (key) => {
    const c = localCars[key];
    const v = wagonVehicle(wagonClass(c.name)!, {
      id: key,
      number: c.number,
      owner: 'K.P.E.V.',
    });
    const parts = placedLocal(key, 0, false, 0, true);
    const a = parts[0].anchors!;
    expect(axlesOf(v)).toEqual([a['axle:-1'].x, a['axle:1'].x]);
    expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
    expect(a['shunter:-1']).toEqual(localDeck(key, -1));
    expect(a['shunter:1']).toEqual(localDeck(key, 1));
    expect(a['gangway:-1']).toBeUndefined();
    expect(parts.some((q) => q.id.startsWith('local:parcels:'))).toBe(true);
    expect(
      placedLocal(key).some((q) => q.id.startsWith('local:parcels:')),
    ).toBe(false);
    for (const doorSide of [-1, 1]) {
      const doors = localDoors(parts, {
        door: 0,
        doorSide: 0,
        wheelAngle: 0,
        cargo: { door: 1, doorSide },
      });
      const moved = doors.filter(
        (d) => !parts.includes(d) && d.id.match(/^local:(load|freight):/),
      );
      expect(moved.length).toBe(key === 'prPwi99' ? 2 : 4);
      expect(moved.every((d) => Number(d.id.split(':')[2]) === doorSide)).toBe(
        true,
      );
    }
  },
);

it.each([
  ['prAB91', 4, 2.5],
  ['prBC91Car', 5, 3.25],
  ['prC91', 5, 2.5],
  ['prAB83I9', 4, 2.5],
  ['prBC83', 5, 2.5],
  ['prC83I10', 5, 2.75],
  ['prAB83', 4, 2.5],
  ['prC83', 5, 2.75],
] as const)(
  'mounts crew, side doors and running sounds on %s',
  (key, n, offset) => {
    const c = localCars[key],
      spec = wagonClass(c.name)!;
    const v = wagonVehicle(spec, {
      id: key,
      number: c.number,
      owner: 'Preußen',
    });
    expect(spec).toMatchObject({
      shape: 'compartment',
      since: key.includes('91') ? 1891 : 1883,
    });
    expect(axlesOf(v)).toEqual([-offset, offset]);
    expect(brakeEquipment(v)).toMatchObject({
      handWeight: 10,
      openStand: true,
    });
    expect(localSeats(key)).toHaveLength(n * 8);
    for (const side of [-1, 1] as const) {
      const parts = placedLocal(key),
        a = parts[0].anchors!;
      expect(vehicleBrakemanParts(v, side).length).toBeGreaterThan(0);
      expect(a['shunter:' + side]).toEqual(localDeck(key, side));
      expect(a['gangway:' + side]).toBeUndefined();
      expect(a['axle:' + side].x).toBe(side * offset);
      const doors = localDoors(parts, {
        door: 1,
        doorSide: side,
        wheelAngle: 0,
      });
      expect(doors).toHaveLength(2 * n);
      for (let i = 0; i < n; i++) {
        const door = doors.find(
          (d) => d.id === 'local:gate:-1:' + side + ':' + i,
        )!;
        expect(door.angle).toBeCloseTo((side * Math.PI) / 2);
        expect(door.position.x).toBeCloseTo(a['door:' + i + ':' + side].x);
        expect(a['boarding:' + i + ':' + side].x).toBe(c.centers[i]);
      }
      expect(doors.filter((d) => d.angle === 0)).toHaveLength(n);
    }
  },
);
