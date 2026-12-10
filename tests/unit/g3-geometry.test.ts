import { describe, expect, it } from 'vitest';
import { placedG3Parts, type G3Variant } from '../../src/rendering/g3-model';
import {
  isG3MovingPart,
  placedG3MovingParts,
} from '../../src/rendering/g3-animation';
import { g3Crosshead, g3Pin, G3_MOTION } from '../../src/rendering/g3-motion';
import { G3 } from '../../src/rendering/g3-spec';
import { g3Hatches } from '../../src/rendering/g3-hatches';
import { g3Boiler } from '../../src/rendering/g3-boiler';
import { g3Tender } from '../../src/rendering/g3-tender';
import { g3CrewAnchors, g3LampPosition } from '../../src/rendering/g3-anchors';
import { locomotivePersonnel } from '../../src/rendering/personnel-engine-mounts';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { G3_WATER_INLET } from '../../src/shared/g3-geometry';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { G3_LENGTH } from '../../src/shared/g3-geometry';
import { vehicleParts } from '../../src/shared/vehicle-parts';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';

const variants: G3Variant[] = ['model', 'engine', 'tender', 'chassis'];

const gaps = (xs: number[]) => {
  const sorted = [...xs].sort((a, b) => b - a);
  return sorted.slice(1).map((x, i) => +(sorted[i] - x).toFixed(3));
};

describe('G 3: Baukasten nach Normalienblatt', () => {
  it('hält Kataloglänge und Achsstände von Lok und Tender', () => {
    const row = locomotiveClasses.find((c) => c.key === 'g3')!;
    expect(G3_LENGTH).toBeCloseTo(row.length, 6);
    expect(gaps(G3.axles)).toEqual([1.85, 1.45]);
    expect(gaps(G3.tenderAxles)).toEqual([1.65, 1.65]);
  });

  it('teilt die Fahrzeuglänge lückenlos auf Lok und Tender auf', () => {
    const [engine, tender] = vehicleParts('Preußische G 3', G3_LENGTH);
    expect([engine.id, tender.id]).toEqual(['engine', 'tender']);
    expect(engine.center + engine.length / 2).toBeCloseTo(G3_LENGTH / 2, 6);
    expect(tender.center - tender.length / 2).toBeCloseTo(-G3_LENGTH / 2, 6);
  });

  it('stellt alle Räder auf die Schiene', () => {
    const wheels = placedG3Parts().filter((p) => p.id.endsWith(':rim'));
    expect(wheels.length).toBe(2 * (3 + 3));
    for (const p of wheels) {
      const low = Math.min(
        ...assemblyFaces([p]).flatMap((f) => f.points.map((q) => q.z)),
      );
      expect(low).toBeCloseTo(0, 2);
    }
  });

  it('hält die Treibstange vor dem Zylinder über eine volle Umdrehung', () => {
    for (let i = 0; i < 36; i++) {
      const phase = (i * Math.PI) / 18;
      for (const side of [-1, 1]) {
        const pin = g3Pin(G3.axles[1], side, phase),
          cross = g3Crosshead(side, phase);
        expect(Math.hypot(cross.x - pin.x, cross.z - pin.z)).toBeCloseTo(
          G3_MOTION.connectingLength,
          9,
        );
        expect(cross.x + 0.17).toBeLessThan(G3.cylinderRear);
      }
    }
  });

  it.each(variants)('baut die Variante %s ohne doppelte Teile', (variant) => {
    const parts = placedG3Parts(0, variant);
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
    const moving = placedG3MovingParts(0, { rotation: 0.4 }, variant);
    expect(moving.length).toBeGreaterThan(0);
    expect(moving.every(isG3MovingPart)).toBe(true);
  });

  it('führt Wasser, Kohle und Sand an die Einfüllstellen', () => {
    const pose = { x: 0, y: 0, angle: 0 };
    const at = (anchors: { position: { x: number; z: number } }[]) => {
      expect(anchors).toHaveLength(1);
      return anchors[0].position;
    };
    const model = 'Preußische G 3';
    expect(at(waterFillingAnchors(model, pose)).x).toBeCloseTo(
      G3_WATER_INLET.x,
      6,
    );
    expect(at(coalFillingAnchors(model, pose)).x).toBeLessThan(G3.joint);
    expect(at(sandFillingAnchors(model, pose)).x).toBeCloseTo(G3.sandX, 6);
  });

  it('stellt Lokführer rechts und Heizer links ins Führerhaus', () => {
    const crew = g3CrewAnchors();
    expect(crew['crew:driver'].y).toBeGreaterThan(0);
    expect(crew['crew:fireman'].y).toBeLessThan(0);
    for (const p of Object.values(crew)) {
      expect(p.x).toBeGreaterThan(G3.cabRear);
      expect(p.x).toBeLessThan(G3.backhead);
    }
    for (const toward of [1, -1] as const)
      expect(
        locomotivePersonnel({ model: 'Preußische G 3' }, true, toward).length,
      ).toBeGreaterThan(0);
  });

  it('setzt die Laternen auf die Pufferbohlen', () => {
    expect(g3LampPosition(1, 1).x).toBe(G3.front);
    expect(g3LampPosition(-1, -1).x).toBe(G3.rear);
  });

  it('klappt Sand- und Wasserdeckel nach oben auf', () => {
    const lids = [...g3Boiler(), ...g3Tender()].filter((p) =>
      /:(sand-lid|water-lid)$/.test(p.id),
    );
    expect(lids.map((p) => p.id).toSorted()).toEqual([
      'g3:sand-lid',
      'g3:water-lid',
    ]);
    const top = (parts: typeof lids, id: string) =>
      Math.max(
        ...parts
          .find((p) => p.id === id)!
          .shapes.flatMap((shape) =>
            shape.kind === 'surface'
              ? shape.points.map((p) => p.z)
              : shape.kind === 'tube'
                ? [shape.from.z, shape.to.z]
                : [shape.from.z + shape.size.z],
          ),
      );
    const open = g3Hatches(lids, { rotation: 0, sand: 1, water: 1 });
    for (const id of ['g3:sand-lid', 'g3:water-lid'])
      expect(top(open, id)).toBeGreaterThan(top(lids, id) + 0.15);
    expect(g3Hatches(lids, { rotation: 0 })).toEqual(lids);
  });
});
