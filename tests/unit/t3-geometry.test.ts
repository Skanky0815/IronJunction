import { T3_CAB } from '../../src/rendering/t3-spec';
import { t3Parts } from '../../src/rendering/t3-model';
import { t3GameLightPoints } from '../../src/rendering/t3-game-lamps';
import { describe, expect, it } from 'vitest';
import { placedT3Parts } from '../../src/rendering/t3-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { T3_GEOMETRY } from '../../src/shared/t3-geometry';
import {
  t3CrankPin,
  t3Crosshead,
  t3ValveLink,
} from '../../src/rendering/t3-kinematics';
import { createWorld } from '../../src/simulation/world';
import { validateSave } from '../../src/persistence/save';

describe('T3 Baukasten und Betriebsgeometrie', () => {
  it.each([0, Math.PI / 7, Math.PI, -Math.PI / 2])(
    'teilt Puffer und Füllpunkte bei Drehung %s',
    (angle) => {
      const parts = placedT3Parts(angle),
        anchor = (id: string) => assemblyAnchor(parts, 't3', id)!;
      const front = anchor('buffer:1:1'),
        rear = anchor('buffer:-1:1');
      expect(Math.hypot(front.x - rear.x, front.y - rear.y)).toBeCloseTo(
        T3_GEOMETRY.length,
        10,
      );
      for (const [kind, points] of [
        ['water', waterFillingAnchors('Preußische T 3', { x: 0, y: 0, angle })],
        ['coal', coalFillingAnchors('Preußische T 3', { x: 0, y: 0, angle })],
      ] as const) {
        for (const p of points) {
          const a = anchor(
            `${kind}:${p.id.endsWith('left') ? 'left' : 'right'}`,
          );
          expect(a.x).toBeCloseTo(p.position.x, 10);
          expect(a.y).toBeCloseTo(p.position.y, 10);
          expect(a.z).toBeCloseTo(p.position.z, 10);
        }
      }
    },
  );
  it('hält Stangenlängen und den unteren Exzenteranschluss über eine Umdrehung', () => {
    for (const side of [-1, 1])
      for (let i = 0; i <= 72; i++) {
        const phase = (i * Math.PI) / 36,
          pin = t3CrankPin(T3_GEOMETRY.axles[1], side, phase),
          head = t3Crosshead(side, phase),
          valve = t3ValveLink(side, phase);
        expect(Math.hypot(head.x - pin.x, head.z - pin.z)).toBeCloseTo(
          1.84,
          10,
        );
        expect(
          Math.hypot(valve.end.x - valve.pivot.x, valve.end.z - valve.pivot.z),
        ).toBeCloseTo(1.034, 10);
        expect(
          Math.hypot(
            valve.end.x - valve.eccentric.x,
            valve.end.z - valve.eccentric.z,
          ),
        ).toBeCloseTo(0.97, 10);
        expect(head.z).toBe(0.64);
        expect(valve.pivot.x).toBeGreaterThan(T3_GEOMETRY.axles[1]);
        expect(valve.pivot.x).toBeLessThan(T3_GEOMETRY.axles[2]);
      }
  });
  it('nutzt das abgenommene Längenmaß in einem ladbaren Spielstand', () => {
    const s = validateSave(createWorld());
    expect(s.vehicles['lok-01'].length).toBeCloseTo(T3_GEOMETRY.length, 10);
  });
});

it.each([1, -1])(
  'setzt die zwei Lichter bei Fahrzeugrichtung %s auf die modellierten Lampen',
  (facing) => {
    for (const angle of [0, Math.PI / 7, Math.PI])
      for (const mode of ['train', 'shunt']) {
        const parts = placedT3Parts(angle),
          lights = t3GameLightPoints(facing, mode, angle),
          expected = (
            mode === 'train'
              ? [-1, 1].map((side) => [facing, side])
              : [-1, 1].map((end) => [end, facing])
          ).map(([end, side]) => {
            const a = assemblyAnchor(parts, 't3', `light:${end}:${side}`)!;
            return { x: a.x, y: a.y - 0.55 * a.z };
          });
        expect(lights).toHaveLength(2);
        lights.forEach((p, i) => {
          expect(p.x).toBeCloseTo(expected[i].x, 10);
          expect(p.y).toBeCloseTo(expected[i].y, 10);
        });
      }
  },
);

it('hält Rückwand, Einstieg und Personalanker am verlängerten Rahmen zusammen', () => {
  const parts = t3Parts(),
    rear = parts.find((p) => p.id === 't3:cab-wall:0')!;
  const wall = rear.shapes.find((s) => s.kind === 'box')!;
  expect(wall.kind).toBe('box');
  if (wall.kind !== 'box') return;
  expect(wall.from.x).toBe(T3_GEOMETRY.frameRear);
  for (const side of [-1, 1]) {
    const steps = parts
      .find((p) => p.id === `t3:steps:${side}`)!
      .shapes.filter((s) => s.kind === 'box');
    expect(steps).toHaveLength(2);
    for (const step of steps) {
      if (step.kind !== 'box') continue;
      expect(step.from.x).toBeLessThan(T3_CAB.doorRear);
      expect(step.from.x + step.size.x).toBeGreaterThan(T3_CAB.doorFront);
      expect(step.size.y).toBeCloseTo(0.12);
      expect(Math.abs(step.from.y + step.size.y / 2)).toBeCloseTo(T3_CAB.stepY);
      expect(
        Math.abs(step.from.y + step.size.y / 2) - step.size.y / 2,
      ).toBeGreaterThan(1.31);
    }
    const anchor = parts[0].anchors![`crew:${side}`];
    expect(anchor.x).toBeCloseTo((T3_CAB.doorRear + T3_CAB.doorFront) / 2);
    expect(anchor.y).toBeCloseTo(side * T3_CAB.stepY);
  }
});
