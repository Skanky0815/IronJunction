import { describe, expect, it } from 'vitest';
import {
  BRAKE_CAB_MODELS,
  brakeCabStudy,
} from '../../src/rendering/brake-cab-studies';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { brakeCabPersonnel } from '../../src/rendering/brake-cab-personnel';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';

describe.each(Object.entries(BRAKE_CAB_MODELS))(
  '%s: Bremserhaus',
  (kind, build) => {
    it.each([-1, 1] as const)(
      'blickt zur Lok auf Wagenseite %s und hält beide Hände an der Bremse',
      (toward) => {
        const parts = build();
        const mount = brakeCabMount(parts)!;
        const crew = brakeCabPersonnel(parts, toward);
        const head = crew.find(
          (part) => part.id === 'personnel:brakeman:head',
        )!;
        expect(Math.cos(head.angle) * toward).toBeGreaterThan(0.9);
        expect(Math.sin(head.angle)).toBeLessThan(0);
        const hands = ['leftHand', 'rightHand'].map((anchor) =>
          assemblyAnchor(crew, 'personnel:brakeman', anchor)!,
        );
        for (const axis of ['x', 'y', 'z'] as const)
          expect((hands[0][axis] + hands[1][axis]) / 2).toBeCloseTo(
            mount.control[axis],
          );
      },
    );

    it('setzt Kopf und Hände aus den gemeinsamen Innenraumankern', () => {
      const parts = build();
      const mount = brakeCabMount(parts)!;
      expect(mount).toBeTruthy();
      const crew = brakeCabPersonnel(parts);
      expect(crew.some((p) => /:(leg|boot):/.test(p.id))).toBe(false);
      const head = assemblyAnchor(crew, 'personnel:brakeman', 'head')!;
      for (const axis of ['x', 'y', 'z'] as const)
        expect(head[axis]).toBeCloseTo(mount.eye[axis]);
      const left = assemblyAnchor(crew, 'personnel:brakeman', 'leftHand')!;
      const right = assemblyAnchor(crew, 'personnel:brakeman', 'rightHand')!;
      for (const axis of ['x', 'y', 'z'] as const)
        expect((left[axis] + right[axis]) / 2).toBeCloseTo(mount.control[axis]);
      expect(
        parts.some((p) =>
          p.shapes.some((s) => s.kind === 'surface' && s.alpha === 0.18),
        ),
      ).toBe(true);
    });

    it.each([Math.PI / 2, Math.PI])(
      'führt alle Personalanker bei Drehung %s mit',
      (angle) => {
        const origin = point(13, -7, 0.25);
        const parts = build();
        const original = brakeCabMount(parts)!;
        const moved = parts.map((p) => ({
          ...p,
          position: transform(p.position, origin, angle),
          angle: p.angle + angle,
        }));
        const crew = brakeCabPersonnel(moved);
        const head = assemblyAnchor(crew, 'personnel:brakeman', 'head')!;
        const expected = transform(original.eye, origin, angle);
        for (const axis of ['x', 'y', 'z'] as const)
          expect(head[axis]).toBeCloseTo(expected[axis]);
      },
    );

    it('teilt feste Vorschaugeometrie und erhält beim Dacheinblick die Anker', () => {
      const closed = brakeCabStudy(`brake-cab-${kind}`)!;
      const open = brakeCabStudy(`brake-cab-${kind}-cutaway`)!;
      expect(brakeCabStudy(`brake-cab-${kind}`)).toBe(closed);
      expect(open.length).toBeLessThan(closed.length);
      expect(brakeCabMount(open)).toEqual(brakeCabMount(closed));
      const crew = closed.find((p) => p.id === 'personnel:brakeman:head')!;
      expect(open.find((p) => p.id === crew.id)!.shapes).toBe(crew.shapes);
    });
  },
);
