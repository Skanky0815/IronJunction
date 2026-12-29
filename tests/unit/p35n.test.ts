import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { expect, it } from 'vitest';
import { placedP35n, p35nPlates } from '../../src/rendering/p35n-model';
import { p35nAnchors } from '../../src/rendering/p35n-gear';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { P35N, p35nServicePoints } from '../../src/shared/p35n-geometry';
import { locomotiveClass } from '../../src/simulation/locomotive-classes';
import { offerFor } from '../../src/simulation/procurement';

it('hält die Radstände der P 3/5 N und die Länge über Puffer ein', () => {
  const a = p35nAnchors(0, false, {});
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(18.524);
  expect(a['axle:8'].x - a['axle:0'].x).toBeCloseTo(16.012);
  expect(a['axle:8'].x - a['axle:4'].x).toBeCloseTo(8.15);
  expect(a['axle:6'].x - a['axle:4'].x).toBeCloseTo(3.8);
  expect(a['axle:8'].x - a['axle:7'].x).toBeCloseTo(2.2);
  for (let i = 0; i < 9; i++) expect(a['wheel:' + i + ':1'].z).toBeCloseTo(0);
  const parts = placedP35n();
  expect(new Set(parts.map((q) => q.id)).size).toBe(parts.length);
});
it.each([-1, 1])(
  'dreht Vorlauf und Tendergestell unabhängig von den Kuppelachsen (%i)',
  (sign) => {
    const yaw = sign * 0.05;
    const bogies = {
      [P35N.leading]: { x: P35N.leading, y: 0, yaw },
      [P35N.rear]: { x: P35N.rear, y: 0, yaw: -yaw },
    };
    const a = p35nAnchors(0, false, bogies);
    expect(a['axle:8'].y).toBeCloseTo(1.1 * Math.sin(yaw));
    expect(a['axle:1'].y).toBeCloseTo(-0.775 * Math.sin(yaw));
    expect(a['axle:5'].y).toBe(0);
    const angle = sign * 0.6;
    const parts = placedP35n(angle, false, 0, { bogies });
    const at = (id: string) => parts.find((q) => q.id === 'p35n:' + id)!;
    expect(at('axle:7.95').angle).toBeCloseTo(angle + yaw);
    expect(at('axle:-6.512').angle).toBeCloseTo(angle - yaw);
    expect(at('axle:1.7').angle).toBeCloseTo(angle);
  },
);
it.each(['water', 'sand', 'coal'] as const)(
  'legt den Füllpunkt für %s auf das passende Fahrzeugteil',
  (kind) => {
    for (const [i, inlet] of p35nServicePoints(kind).entries()) {
      const parts = placedP35n(0, false, 0, {}, inlet.part);
      const id = kind === 'water' ? 'water:' + (i ? 1 : -1) : kind;
      const anchor = assemblyAnchor(parts, 'p35n', id)!;
      expect(anchor.x).toBeCloseTo(inlet.position.x);
      expect(anchor.y).toBeCloseTo(inlet.position.y);
      expect(anchor.z).toBeCloseTo(inlet.position.z);
    }
  },
);
it('bietet die P 3/5 N in Bayern für den Personenverkehr an', () => {
  expect(offerFor(P35N.model)).toMatchObject({
    price: 116000,
    upkeep: 58,
    suppliers: ['bayern'],
  });
  expect(locomotiveClass(P35N.model)).toMatchObject({
    categories: ['P', 'E', 'Lz'],
    fuel: 6500,
    water: 18200,
    maxSpeed: 90,
  });
  expect(p35nPlates('P 3/5 N · 7103')[2][0]).toBe('7103');
});

it('trägt die zwei vorderen Laternen auch bei geöffneter Rauchkammertür auf der Pufferbohle', () => {
  const parts = placedP35n(0, false, 0, { door: 1 });
  expect(parts.filter((q) => q.id.startsWith('p35n:lamp:1:'))).toHaveLength(2);
  for (const side of [-1, 1]) {
    const lamp = parts.find((q) => q.id === 'p35n:lamp:1:' + side)!;
    expect(lamp.position).toEqual(
      assemblyAnchor(parts, 'p35n', 'lamp:1:' + side),
    );
    expect(lamp.angle).toBe(0);
  }
});

it.each([0, Math.PI])(
  'zeigt beide Seitenfenster in der Porträtansicht bei %i rad',
  (angle) => {
    const glass = assemblyFaces(placedP35n(angle)).filter(
      (q) => q.material === 'windowGlass',
    );
    expect(glass.filter((q) => q.normal.y > 0.99)).toHaveLength(2);
    expect(glass.filter((q) => Math.abs(q.normal.x) > 0.99)).toHaveLength(2);
  },
);

it.each([0, 0.7, Math.PI])(
  'führt die Griffe der P 3/5 N bei %f rad mit den Bauteilen mit',
  (angle) => {
    const closed = placedP35n(angle);
    const open = placedP35n(angle, false, 0, {
      entry: 1,
      water: 1,
      sand: 1,
      door: 1,
    });
    for (const id of [
      'entry:1',
      'entry:-1',
      'hatch:sand',
      'hatch:water:1',
      'hatch:water:-1',
    ]) {
      const grip = assemblyAnchor(open, 'p35n', 'handle:' + id)!;
      const actual = assemblyAnchor(open, 'p35n:' + id, 'handle')!;
      expect(grip.x).toBeCloseTo(actual.x);
      expect(grip.y).toBeCloseTo(actual.y);
      expect(grip.z).toBeCloseTo(actual.z);
      expect(grip).not.toEqual(assemblyAnchor(closed, 'p35n', 'handle:' + id));
    }
    for (const id of [
      'hinge:entry:1',
      'hinge:entry:-1',
      'hinge:smokebox',
      'sand',
      'coal',
    ]) {
      expect(assemblyAnchor(open, 'p35n', id)).toEqual(
        assemblyAnchor(closed, 'p35n', id),
      );
    }
    expect(assemblyAnchor(open, 'p35n', 'handle:smokebox')).not.toEqual(
      assemblyAnchor(closed, 'p35n', 'handle:smokebox'),
    );
  },
);
it('öffnet die Einstiege bei der Reinigung nach innen und schließt sie zur Fahrt', () => {
  for (const s of [-1, 1]) {
    const at = (cleaning: number) =>
      assemblyAnchor(
        placedP35n(0, false, 0, { cleaning }),
        'p35n',
        'handle:entry:' + s,
      )!;
    expect(s * at(5).y).toBeLessThan(s * at(0).y);
    expect(at(11)).toEqual(at(0));
  }
});
