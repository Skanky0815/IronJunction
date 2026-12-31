import { saxA10Styles, saxA10Number } from '../../src/shared/saxon-a10';
import { createGame } from '../../src/simulation/fixed-timetable';
import {
  buyVehicle,
  offerFor,
  purchasedVehicle,
} from '../../src/simulation/procurement';
import { brakeEquipment } from '../../src/simulation/freight-brakes';
import { validateSave } from '../../src/persistence/save';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { ommkPlate } from '../../src/rendering/ommk-drawing';
import { ommkVehicleVariant } from '../../src/rendering/ommk-vehicle';
import { expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { placedOmmkParts } from '../../src/rendering/ommk-model';
import { ommkDoors } from '../../src/rendering/ommk-doors';
import { ommkSpec } from '../../src/rendering/ommk-spec';
import { wagonCurve } from '../helpers/wagon-levels';
import { vehiclePoses } from '../../src/simulation/track';
import { applyCommand } from '../../src/simulation/engine';

it.each(['normalPlain', 'normalCab', 'highCab'] as const)(
  '%s keeps metric buffer, wheel and attachment positions when rotated',
  (variant) => {
    for (const angle of [0, Math.PI / 3, Math.PI]) {
      const parts = placedOmmkParts(variant, angle);
      const anchor = (name: string) => assemblyAnchor(parts, 'ommk', name)!;
      const front = anchor('buffer:front:1');
      const rear = anchor('buffer:rear:1');
      expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(
        ommkSpec(variant).length,
      );
      const a = anchor('wheel:1:1'),
        b = anchor('wheel:-1:1');
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(4.5);
      expect(a.z).toBe(0);
      for (const end of ['front', 'rear']) {
        expect(anchor(`shunter:${end}:right`).z).toBeGreaterThan(0);
        expect(anchor(`tail:round:${end}`).z).toBeCloseTo(1.1);
        expect(anchor(`couplingTrigger:${end}`).z).toBeCloseTo(front.z);
      }
    }
  },
);

it('opens paired iron leaves independently of the bottom-hinged wooden flaps', () => {
  const closed = ommkDoors('highCab');
  const upper = ommkDoors('highCab', 1, 0);
  const lower = ommkDoors('highCab', 0, 1);
  expect(upper.filter((p) => p.id.includes('upper-hatch:'))).toHaveLength(8);
  expect(lower.filter((p) => p.id.includes('lower-hatch:'))).toHaveLength(4);
  for (const p of closed) {
    const u = upper.find((x) => x.id === p.id)!;
    const l = lower.find((x) => x.id === p.id)!;
    expect(u.origin).toEqual(p.origin);
    expect(l.origin).toEqual(p.origin);
    if (p.id.includes('upper-hatch:')) {
      expect(u.yaw).not.toBe(p.yaw);
      expect(l).toEqual(p);
    } else if (p.id.includes('lower-hatch:')) {
      expect(u).toEqual(p);
      expect(l.shapes).not.toEqual(p.shapes);
    }
  }
});

it('reverses the curve consist without position jumps or lost wagons', () => {
  const { s, c } = wagonCurve('wagen-ommk');
  const before = vehiclePoses(s);
  expect(before).toHaveLength(Object.keys(s.vehicles).length);
  expect(before.some((p) => Math.abs(p.angle) > 0.1)).toBe(true);
  applyCommand(s, { type: 'reverse', consistId: c.id });
  const after = vehiclePoses(s);
  for (const p of before) {
    const q = after.find((x) => x.id === p.id)!;
    expect(q.x).toBeCloseTo(p.x, 6);
    expect(q.y).toBeCloseTo(p.y, 6);
  }
});

it.each(saxA10Styles)(
  'keeps A10 running gear and crew on $number',
  ({ model, cab, number }) => {
    const s = createGame();
    expect(offerFor(model)?.suppliers).toEqual(['sachsen']);
    for (let i = 0; i < 2; i++) {
      buyVehicle(s, model, 'sachsen');
      const v = purchasedVehicle(s.purchases.at(-1)!);
      const serial = String(Number(number) + i * (cab ? 1 : 2));
      expect(v.number).toBe('Ommk(u) ' + serial);
      expect(v.brakeCab).toBe(cab);
      expect(v.length).toBe(cab ? 9.8 : 9.1);
      expect(v.capacity).toBe(20);
      const variant = ommkVehicleVariant(v),
        parts = placedOmmkParts(variant);
      expect(
        ommkPlate(ommkSpec(variant), v.administration, v.number).caption?.lines,
      ).toEqual([serial, 'Ommk(u)']);
      expect(brakeEquipment(v).handWeight).toBe(cab ? 10 : 0);
      expect(!!vehicleBrakemanParts(v, 1).length).toBe(cab);
      for (const end of [-1, 1] as const)
        expect(shunterAnchor(v, end)).toEqual(
          assemblyAnchor(
            parts,
            'ommk',
            'shunter:' + (end > 0 ? 'front' : 'rear') + ':right',
          ),
        );
      for (const facing of [-1, 1] as const) {
        const actual = axlesOf({ ...v, facing });
        for (const e of [-1, 1])
          expect(actual[(e + 1) / 2]).toBeCloseTo(
            facing *
              assemblyAnchor(parts, 'ommk', 'wheel:' + e * facing + ':1')!.x,
          );
      }
    }
    expect(validateSave(s)).toEqual(s);
  },
);
it('keeps the Saxon A10 series distinct across the higher starting number', () => {
  const numbers = saxA10Styles.flatMap(({ model }) =>
    Array.from({ length: 900 }, (_, i) => saxA10Number(model, i + 1)),
  );
  expect(new Set(numbers).size).toBe(numbers.length);
});
