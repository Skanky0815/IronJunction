import { describe, expect, it } from 'vitest';
import { placedCoachParts } from '../../src/rendering/compartment-coach-model';
import {
  coachDoorDrives,
  coachRotatedSpokes,
} from '../../src/rendering/compartment-coach-motion';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { COACH_LIVERIES } from '../../src/rendering/compartment-coach-spec';
import type { CoachLivery } from '../../src/rendering/compartment-coach-spec';

describe('Abteilwagenbewegung', () => {
  it.each(Object.keys(COACH_LIVERIES) as CoachLivery[])(
    'keeps hinges and running gear fixed while %s doors open outward',
    (variant) => {
      for (const angle of [0, Math.PI / 7, Math.PI, Math.PI * 1.23]) {
        for (const side of [-1, 1]) {
          const closed = placedCoachParts(variant, angle, 11.6);
          const opened = placedCoachParts(
            variant,
            angle,
            11.6,
            coachDoorDrives({ door: 1, doorSide: side, wheelAngle: 0 }),
          );
          for (let i = 0; i < 5; i++) {
            const id = `coach:door:${side}:${i}`;
            expect(assemblyAnchor(opened, id, 'hinge')).toEqual(
              assemblyAnchor(closed, id, 'hinge'),
            );
            const before = assemblyAnchor(closed, id, 'handle')!;
            const after = assemblyAnchor(opened, id, 'handle')!;
            expect(
              side *
                (-(after.x - before.x) * Math.sin(angle) +
                  (after.y - before.y) * Math.cos(angle)),
            ).toBeGreaterThan(0.5);
          }
          expect(
            opened.filter((p) => !p.id.startsWith(`coach:door:${side}:`)),
          ).toEqual(
            closed.filter((p) => !p.id.startsWith(`coach:door:${side}:`)),
          );
        }
      }
    },
  );

  it('rotates all six spoke wheels around fixed axle centres without changing radii', () => {
    const parts = placedCoachParts('bc3', Math.PI / 7, 11.8);
    const base = coachRotatedSpokes(parts, 0),
      turned = coachRotatedSpokes(parts, Math.PI / 2);
    expect(turned).toHaveLength(6);
    turned.forEach((wheel, i) => {
      expect(wheel.position).toEqual(base[i].position);
      expect(wheel.angle).toBe(base[i].angle);
      wheel.shapes.forEach((s, j) => {
        const a = base[i].shapes[j];
        if (s.kind !== 'tube' || a.kind !== 'tube')
          throw Error('Expected spokes');
        for (const key of ['from', 'to'] as const) {
          expect(s[key].y).toBe(a[key].y);
          expect(s[key].x).toBeCloseTo(-(a[key].z - 0.5));
          expect(s[key].z).toBeCloseTo(0.5 + a[key].x);
          expect(Math.hypot(s[key].x, s[key].z - 0.5)).toBeCloseTo(
            Math.hypot(a[key].x, a[key].z - 0.5),
          );
        }
      });
    });
  });
});
