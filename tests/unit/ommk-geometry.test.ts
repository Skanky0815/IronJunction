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
  const { s, c } = wagonCurve('e2e-wagen-ommk');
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
