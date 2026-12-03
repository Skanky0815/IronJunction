import { describe, expect, it } from 'vitest';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import {
  lanternAngle,
  LANTERN_DURATION,
  switchLanternParts,
} from '../../src/rendering/switch-lantern-model';

describe('modulare Weichenlaterne', () => {
  it('dreht beide Bauarten genau eine Vierteldrehung und kehrt zurück', () => {
    for (const side of [-1, 1] as const) {
      expect(lanternAngle(side, true, 0)).toBe(0);
      expect(lanternAngle(side, true, LANTERN_DURATION)).toBe(
        (side * Math.PI) / 2,
      );
      expect(lanternAngle(side, false, 0)).toBe((side * Math.PI) / 2);
      expect(lanternAngle(side, false, LANTERN_DURATION)).toBe(0);
      expect(lanternAngle(side, true, null)).toBe((side * Math.PI) / 2);
    }
  });
  it('zeigt in Abzweigstellung den Pfeil vorne und die Scheibe hinten', () => {
    for (const side of [-1, 1] as const) {
      const parts = switchLanternParts(side, (side * Math.PI) / 2);
      const arrow = parts.find((p) => p.id === 'lantern-face-branch')!;
      const circle = parts.find((p) => p.id === 'lantern-face-trailing')!;
      expect(Math.cos(arrow.angle)).toBeCloseTo(1);
      expect(Math.cos(circle.angle)).toBeCloseTo(-1);
      expect(assemblyAnchor(parts, arrow.id, 'face')!.y).toBeGreaterThan(0);
      expect(assemblyAnchor(parts, circle.id, 'face')!.y).toBeLessThan(0);
    }
  });
  it('hält Drehachse und Fuß bei Bewegung und gemeinsamer Objektdrehung fest', () => {
    for (const side of [-1, 1] as const)
      for (const yaw of [0, Math.PI / 3, Math.PI]) {
        const fixed = switchLanternParts(side, 0, yaw);
        for (const angle of [(side * Math.PI) / 4, (side * Math.PI) / 2]) {
          const moving = switchLanternParts(side, angle, yaw);
          expect(moving.find((p) => p.id === 'lantern-support')).toEqual(
            fixed.find((p) => p.id === 'lantern-support'),
          );
          expect(moving.find((p) => p.id === 'lantern-head')!.position).toEqual(
            assemblyAnchor(moving, 'switch-lantern', 'pivot'),
          );
        }
      }
  });
});
