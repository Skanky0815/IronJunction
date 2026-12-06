import { P8_TENDER_GAP } from '../../src/shared/p8-geometry';
import { describe, expect, it } from 'vitest';
import { p8Anchors } from '../../src/rendering/p8-anchors';
import { placedP8Parts, type P8Variant } from '../../src/rendering/p8-model';
import {
  placedP8MovingParts,
  isP8MovingPart,
} from '../../src/rendering/p8-moving-parts';
import {
  p8Pin,
  p8Crosshead,
  p8ValveLink,
  P8_MOTION,
  P8_REST,
} from '../../src/rendering/p8-motion';
import { P8 } from '../../src/rendering/p8-spec';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';

const variants: P8Variant[] = [
  'model',
  'engine',
  'tender',
  'chassis',
  'bogie-left',
  'bogie-right',
];

describe('P8: gemeinsamer Baukasten für Stand und Animation', () => {
  it('hält Stangenlängen, Kreuzkopf und Viertelung über volle Umdrehungen ein', () => {
    for (let i = -36; i <= 36; i++) {
      const phase = (i * Math.PI) / 18;
      const right = p8Pin(P8.axles[1], 1, phase),
        left = p8Pin(P8.axles[1], -1, phase);
      const dot =
        (right.x - P8.axles[1]) * (left.x - P8.axles[1]) +
        (right.z - P8.radius) * (left.z - P8.radius);
      expect(dot).toBeCloseTo(0, 10);
      for (const side of [-1, 1]) {
        const pins = P8.axles.map((x) => p8Pin(x, side, phase));
        const cross = p8Crosshead(side, phase);
        expect(
          Math.hypot(cross.x - pins[1].x, cross.z - pins[1].z),
        ).toBeCloseTo(P8_MOTION.connectingLength, 9);
        expect(cross.z).toBe(P8_MOTION.pistonZ);
        expect(pins[2].x - pins[0].x).toBeCloseTo(P8.axles[2] - P8.axles[0], 9);
        for (const p of Object.values(p8ValveLink(side, phase)))
          expect(Number.isFinite(p.x + p.y + p.z)).toBe(true);
      }
    }
  });

  it.each(variants)(
    'verwendet dieselbe bewegliche Geometrie in der Variante %s',
    (variant) => {
      const motion = {
        rotation: 1.7,
        sand: 0.6,
        water: 0.8,
        leadingYaw: 0.15,
        tenderRearYaw: -0.12,
        tenderFrontYaw: 0.12,
      };
      const full = placedP8Parts(0.7, variant, motion).filter(isP8MovingPart);
      const moving = placedP8MovingParts(0.7, motion, variant).filter(
        isP8MovingPart,
      );
      expect(moving.map((p) => p.id).sort()).toEqual(
        full.map((p) => p.id).sort(),
      );
      const byId = new Map(full.map((p) => [p.id, p]));
      for (const part of moving) {
        const expected = byId.get(part.id)!;
        expect(part.position).toEqual(expected.position);
        expect(part.angle).toBeCloseTo(expected.angle, 10);
        expect(part.shapes).toEqual(expected.shapes);
      }
    },
  );

  it('bewegt kleine Radsätze entsprechend ihrer Radgröße und erhält den Radaufstand', () => {
    const motion = { ...P8_REST, rotation: Math.PI };
    const rest = placedP8Parts(),
      moving = placedP8Parts(0, 'model', motion);
    for (const group of ['engine', 'tender', 'leading']) {
      const anchors = p8Anchors();
      for (const [id, p] of Object.entries(anchors).filter(([id]) =>
        id.startsWith(`wheel:${group}:`),
      )) {
        expect(p.z).toBe(0);
        expect(assemblyAnchor(moving, 'p8', id)).toEqual(
          assemblyAnchor(rest, 'p8', id),
        );
      }
    }
    const spokes = moving.filter((p) => p.id.endsWith(':spokes'));
    expect(spokes).toHaveLength(18);
    expect(
      spokes.every((p) =>
        p.shapes.every(
          (s) =>
            s.kind !== 'surface' ||
            s.points.every((v) => Number.isFinite(v.x + v.y + v.z)),
        ),
      ),
    ).toBe(true);
  });

  it('bietet vollständige Anker, variantengerecht und korrekt gedreht', () => {
    const anchors = p8Anchors();
    expect(Object.keys(anchors)).toEqual(
      expect.arrayContaining([
        'crew:driver',
        'crew:fireman',
        'crew:driver-rest',
        'crew:tender:rear-right',
        'water:center',
        'hatch:water',
        'coal:fill',
        'sand:front',
        'hatch:sand:front',
        'coupling:front',
        'coupling:rear',
        'couplingTrigger:front',
        'couplingTrigger:rear',
        'lamp:front:left',
        'light:rear:right',
        'tail:tender:left',
        'tail:round:rear',
        'drawbar:engine',
        'tender:drawbar',
        'bogie:leading:pivot',
      ]),
    );
    for (const angle of [0, Math.PI / 3, Math.PI]) {
      const parts = placedP8Parts(angle);
      for (const [id, p] of Object.entries(anchors))
        expect(assemblyAnchor(parts, 'p8', id)).toEqual(
          transform(p, point(), angle),
        );
    }
    expect(p8Anchors('tender')).not.toHaveProperty('crew:driver');
    expect(p8Anchors('engine')).not.toHaveProperty('water:center');
    expect(p8Anchors('chassis')).not.toHaveProperty('hatch:water');
  });

  it('öffnet beide Deckel ohne Verschieben der Versorgungs- und Scharnierpunkte', () => {
    const rest = placedP8Parts(),
      opened = placedP8Parts(0, 'model', { ...P8_REST, sand: 1, water: 1 });
    for (const [part, hinge] of [
      ['sand-lid', 'hatch:sand:front'],
      ['water-lid', 'hatch:water'],
    ]) {
      const a = rest.find((p) => p.id === `p8:${part}`)!,
        b = opened.find((p) => p.id === `p8:${part}`)!;
      expect(assemblyAnchor(opened, 'p8', hinge)).toEqual(
        assemblyAnchor(rest, 'p8', hinge),
      );
      const height = (p: typeof a) =>
        Math.max(
          ...assemblyFaces([p]).flatMap((f) => f.points.map((v) => v.z)),
        );
      expect(height(b)).toBeGreaterThan(height(a) + 0.3);
    }
    expect(assemblyAnchor(opened, 'p8', 'water:center')).toEqual(
      assemblyAnchor(rest, 'p8', 'water:center'),
    );
  });
  it('dreht beide Tenderdrehgestelle unabhängig um feste Zapfen und führt ihre Anker mit', () => {
    const motion = {
      ...P8_REST,
      leadingYaw: 0.14,
      tenderRearYaw: -0.1,
      tenderFrontYaw: 0.13,
    };
    const parts = placedP8Parts(0, 'model', motion);
    const anchors = p8Anchors('model', motion);
    for (const [index, name, yaw] of [
      [0, 'rear', -0.1],
      [1, 'front', 0.13],
    ] as const) {
      const root = parts.find((p) => p.id === `p8:tender-bogie:${name}`)!;
      expect(root.position).toEqual(
        point(P8.tenderBogieCenters[index] - P8_TENDER_GAP),
      );
      expect(root.angle).toBe(yaw);
      const wheels = parts.filter(
        (p) => p.parent === root.id && p.id.endsWith(':spokes'),
      );
      expect(wheels).toHaveLength(4);
      for (const wheel of wheels) expect(wheel.angle).toBe(yaw);
      const left = wheels.filter((p) => p.id.includes(':-1:'));
      expect(
        Math.hypot(
          left[1].position.x - left[0].position.x,
          left[1].position.y - left[0].position.y,
        ),
      ).toBeCloseTo(1.8, 9);
      const anchor = anchors[`wheel:tender:${index * 2}:-1`];
      const expected = transform(point(0, -0.7175, 0), left[0].position, yaw);
      expect(anchor.x).toBeCloseTo(expected.x, 9);
      expect(anchor.y).toBeCloseTo(expected.y, 9);
    }
  });
});
