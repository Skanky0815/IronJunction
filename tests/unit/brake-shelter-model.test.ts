import { describe, expect, it } from 'vitest';
import { placedSmlParts } from '../../src/rendering/sml-model';
import { brakeCabStudy } from '../../src/rendering/brake-cab-studies';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';

describe.each([
  [
    'sml',
    () => placedSmlParts(true, 'empty'),
    () => placedSmlParts(true, 'empty', 0, 'shelter'),
    'coupling:1',
    'coupling:-1',
  ],
] as const)('%s: offener Unterstand', (kind, closed, shelter, front, rear) => {
  it('erhält Kupplungsanker und Standhöhe des Wagens', () => {
    const original = closed(),
      open = shelter();
    for (const anchor of [front, rear])
      expect(assemblyAnchor(open, kind, anchor)).toEqual(
        assemblyAnchor(original, kind, anchor),
      );
    const mount = brakeCabMount(open)!;
    expect(mount.position.z).toBeCloseTo(1.3);
    expect(open.some((part) => part.id === 'sml:brake-platform')).toBe(false);
    const floor = open.find((part) => part.id === 'sml:floor')!;
    expect(
      floor.shapes.some(
        (shape) =>
          shape.kind === 'box' &&
          shape.from.x < mount.position.x &&
          shape.from.x + shape.size.x > mount.position.x &&
          shape.from.y <= 0 &&
          shape.from.y + shape.size.y >= 0,
      ),
    ).toBe(true);
    const fittings = open.find((part) =>
      part.id.endsWith('brake-shelter-fittings'),
    )!;
    const spindle = fittings.shapes.find(
      (shape) => shape.kind === 'tube' && shape.to.z === 0.98,
    )!;
    expect(spindle.kind).toBe('tube');
    if (spindle.kind === 'tube') {
      expect(mount.control.x).toBeCloseTo(fittings.position.x + spindle.to.x);
      expect(mount.control.z).toBeCloseTo(fittings.position.z + spindle.to.z);
    }
  });

  it('hat eine vollständig offene Einstiegsseite und festen Windschutz gegenüber', () => {
    const walls = shelter().find((part) =>
      part.id.endsWith('brake-shelter-walls'),
    )!.shapes;
    const solidAt = (y: number) =>
      walls.some(
        (shape) =>
          shape.kind === 'box' &&
          shape.from.x < 0.4 &&
          shape.from.x + shape.size.x > 0.4 &&
          shape.from.y <= y &&
          shape.from.y + shape.size.y >= y &&
          shape.from.z < 1.3 &&
          shape.from.z + shape.size.z > 1.3,
      );
    expect(solidAt(-0.62)).toBe(false);
    expect(solidAt(0.61)).toBe(true);
  });

  it.each(['', '-loco-left'])(
    'zeigt die vollständige Figur bei Blickvariante %s',
    (direction) => {
      const variant = `brake-cab-${kind}-shelter${direction}`;
      const parts = brakeCabStudy(variant)!;
      const open = brakeCabStudy(variant + '-cutaway')!;
      expect(parts.some((part) => part.id.includes(':boot:'))).toBe(true);
      expect(parts.some((part) => part.id.endsWith('brake-shelter-roof'))).toBe(
        true,
      );
      expect(open.some((part) => part.id.endsWith('brake-shelter-roof'))).toBe(
        false,
      );
      expect(brakeCabMount(open)).toEqual(brakeCabMount(parts));
      const head = parts.find((part) => part.id.endsWith(':head'))!;
      expect(Math.cos(head.angle) * (direction ? -1 : 1)).toBeGreaterThan(0.9);
      expect(brakeCabStudy(variant)).toBe(parts);
    },
  );
});
