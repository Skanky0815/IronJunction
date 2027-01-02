import { compartmentX } from '../../src/shared/schwerin';
import { describe, expect, it } from 'vitest';
import { placedCoachParts } from '../../src/rendering/compartment-coach-model';
import {
  coachDoorDrives,
  coachRotatedSpokes,
} from '../../src/rendering/compartment-coach-motion';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { coachBody } from '../../src/rendering/compartment-coach-body';
import {
  COACH,
  COACH_LIVERIES,
  coachColor,
  coachDoorX,
} from '../../src/rendering/compartment-coach-spec';
import type { CoachLivery } from '../../src/rendering/compartment-coach-spec';

describe('Abteilwagenbewegung', () => {
  it.each(Object.keys(COACH_LIVERIES) as CoachLivery[])(
    'leaves every %s doorway clear above the sill on both sides',
    (variant) => {
      const body = coachBody(variant);
      const fixed = body
        .filter((part) => !part.drive)
        .flatMap((part) => part.shapes)
        .filter((s) => s.kind === 'box');
      for (const side of [-1, 1]) {
        for (let i = 0; i < COACH_LIVERIES[variant].classes.length; i++) {
          const x = variant === 'mffec3' ? compartmentX(i) : coachDoorX(i);
          const y = side * 1.4;
          const door = body.find((p) => p.id === `coach:door:${side}:${i}`)!;
          const leaf = door.shapes.find(
            (s) => s.kind === 'box' && s.size.x === 0.68 && s.from.z === 0,
          );
          expect(door.origin.z).toBeCloseTo(COACH.floor + 0.03);
          expect(leaf).toBeDefined();
          for (const [offset, top, depth] of [
            [0, 1.33, 0.125],
            [0.8, 2.09, 0.09],
          ]) {
            const panel = fixed.find(
              (s) =>
                s.from.z === COACH.floor &&
                s.from.y <= y &&
                s.from.y + s.size.y >= y &&
                s.from.x <= x + offset &&
                s.from.x + s.size.x >= x + offset,
            );
            expect(panel).toMatchObject({
              color: coachColor(variant, i),
              material: 'coachPaint',
              size: { y: depth },
            });
            expect(panel!.from.z + panel!.size.z).toBeCloseTo(top);
          }
          const obstacles = fixed.filter(
            (s) =>
              s.from.x < x + 0.3 &&
              s.from.x + s.size.x > x - 0.3 &&
              s.from.y < y + 0.2 &&
              s.from.y + s.size.y > y - 0.2 &&
              s.from.z < 3.03 &&
              s.from.z + s.size.z > 1.33,
          );
          expect(obstacles).toEqual([]);
        }
      }
    },
  );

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
            coachDoorDrives(
              { door: 1, doorSide: side, wheelAngle: 0 },
              COACH_LIVERIES[variant].classes.length,
            ),
          );
          for (let i = 0; i < COACH_LIVERIES[variant].classes.length; i++) {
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
