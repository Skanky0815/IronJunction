import { placedT3Parts } from '../../src/rendering/t3-model';
import { placedT11Parts } from '../../src/rendering/t11-model';
import { placedG81Parts } from '../../src/rendering/g81-model';
import { placedP8Parts } from '../../src/rendering/p8-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  locomotiveClasses,
  supplyCapacity,
} from '../../src/simulation/locomotive-classes';
import { validateSave } from '../../src/persistence/save';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';

describe('Vorbereitete Sandvorräte', () => {
  it('initialisiert gültige Vorräte und erhält sie beim Speichern', () => {
    const s = createWorld();
    const lok = s.vehicles['lok-01'];
    expect(lok.sand).toBe(supplyCapacity(lok).sand / 2);
    expect(validateSave(structuredClone(s)).vehicles['lok-01'].sand).toBe(
      lok.sand,
    );
    for (const v of Object.values(s.vehicles)) {
      expect(v.sand).toBeGreaterThanOrEqual(0);
      expect(v.sand).toBeLessThanOrEqual(supplyCapacity(v).sand);
    }
  });

  it.each([-1, 101, NaN, Infinity])(
    'weist ungültigen T3-Vorrat %s ab',
    (sand) => {
      const s = createWorld();
      s.vehicles['lok-01'].sand = sand;
      expect(() => validateSave(s)).toThrow();
    },
  );

  it('kennzeichnet die Kapazitäten ausdrücklich als Spielannahmen', () => {
    for (const c of locomotiveClasses) {
      expect(c.sand).toBeGreaterThan(0);
      expect(c.assumed).toContain('Sandvorrat (Spielwert)');
    }
  });

  it.each([
    'Preußische T 3',
    'Preußische T 11',
    'Preußische G 8.1',
    'Preußische P 8',
  ])('dreht die Sandfüllpunkte von %s mit dem Fahrzeug', (model) => {
    const anchors = sandFillingAnchors(model, { x: 0, y: 0, angle: 0 });
    const turned = sandFillingAnchors(model, { x: 10, y: 20, angle: Math.PI });
    expect(anchors.length).toBe(model === 'Preußische G 8.1' ? 2 : 1);
    anchors.forEach((a, i) => {
      expect(a.part).not.toBe('tender');
      expect(turned[i].position.x).toBeCloseTo(10 - a.position.x);
      expect(turned[i].position.y).toBeCloseTo(20 - a.position.y);
      expect(turned[i].position.z).toBe(a.position.z);
    });
  });
});

const models = [
  {
    model: 'Preußische T 3',
    root: 't3',
    parts: (angle: number) => placedT3Parts(angle),
  },
  {
    model: 'Preußische T 11',
    root: 't11',
    parts: (angle: number) => placedT11Parts(angle),
  },
  {
    model: 'Preußische G 8.1',
    root: 'g81',
    parts: (angle: number) => placedG81Parts(angle, 'engine'),
  },
  {
    model: 'Preußische P 8',
    root: 'p8',
    parts: (angle: number) => placedP8Parts(angle, 'engine'),
  },
];

it.each(models)(
  'verbindet Sand-Serviceanker und echtes Modell bei $model',
  ({ model, root, parts }) => {
    for (const angle of [0, Math.PI / 3, Math.PI]) {
      const pose = { x: 10, y: 20, angle };
      const anchors = sandFillingAnchors(model, pose, {
        body: pose,
        engine: pose,
      });
      const placed = parts(angle);
      for (const a of anchors) {
        const p = assemblyAnchor(placed, root, a.id)!;
        expect(p).not.toBeNull();
        expect(a.position.x).toBeCloseTo(p.x + pose.x, 8);
        expect(a.position.y).toBeCloseTo(p.y + pose.y, 8);
        expect(a.position.z).toBeCloseTo(p.z, 8);
      }
    }
  },
);
