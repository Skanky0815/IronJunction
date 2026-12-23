import { describe, expect, it } from 'vitest';
import { placedS9Parts, type S9Variant } from '../../src/rendering/s9-model';
import {
  isS9MovingPart,
  placedS9MovingParts,
} from '../../src/rendering/s9-animation';
import { s9Crosshead, s9Pin, S9_MOTION } from '../../src/rendering/s9-motion';
import { S9 } from '../../src/rendering/s9-spec';
import { s9Hatches } from '../../src/rendering/s9-hatches';
import { s9Boiler } from '../../src/rendering/s9-boiler';
import { s9Tender } from '../../src/rendering/s9-tender';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { S9_LENGTH } from '../../src/shared/s9-geometry';
import { vehicleParts } from '../../src/shared/vehicle-parts';
import { locomotiveClasses } from '../../src/simulation/locomotive-classes';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { locomotivePersonnel } from '../../src/rendering/personnel-engine-mounts';
import { s9CrewAnchors, s9LampPosition } from '../../src/rendering/s9-anchors';

const variants: S9Variant[] = [
  'model',
  'engine',
  'tender',
  'chassis',
  'bogie-left',
  'bogie-right',
];

describe('S 9: Baukasten nach Konstruktionszeichnung', () => {
  it('übernimmt Länge und Achsstände der Zeichnung', () => {
    const row = locomotiveClasses.find((c) => c.key === 's9')!;
    expect(S9_LENGTH).toBeCloseTo(row.length, 1);
    const axles = [...S9.leading, ...S9.axles, S9.trailing].sort(
      (a, b) => b - a,
    );
    const gaps = axles.slice(1).map((x, i) => axles[i] - x);
    expect(gaps.map((g) => +g.toFixed(3))).toEqual([2.2, 2.35, 2.3, 3.9]);
    expect(axles[0] - axles[4]).toBeCloseTo(10.75, 6);
    const tender = [...S9.tenderAxles].sort((a, b) => b - a);
    expect(tender.slice(1).map((x, i) => +(tender[i] - x).toFixed(3))).toEqual([
      1.6, 2.2, 1.6,
    ]);
  });

  it('teilt die Fahrzeuglänge lückenlos auf Lok und Tender auf', () => {
    const parts = vehicleParts('Preußische S 9', S9_LENGTH);
    expect(parts.map((p) => p.id)).toEqual(['engine', 'tender']);
    const [engine, tender] = parts;
    expect(engine.center + engine.length / 2).toBeCloseTo(S9_LENGTH / 2, 6);
    expect(tender.center - tender.length / 2).toBeCloseTo(-S9_LENGTH / 2, 6);
  });

  it('stellt alle Räder auf die Schiene', () => {
    const wheels = placedS9Parts().filter((p) => p.id.endsWith(':rim'));
    expect(wheels.length).toBe(2 * (2 + 2 + 1 + 4));
    for (const p of wheels) {
      const low = Math.min(
        ...assemblyFaces([p]).flatMap((f) => f.points.map((q) => q.z)),
      );
      expect(low).toBeCloseTo(0, 2);
    }
  });

  it('hält Treibstangenlänge und Viertelung über eine volle Umdrehung', () => {
    for (let i = 0; i < 36; i++) {
      const phase = (i * Math.PI) / 18;
      for (const side of [-1, 1]) {
        const pin = s9Pin(S9.axles[1], side, phase),
          cross = s9Crosshead(side, phase);
        expect(Math.hypot(cross.x - pin.x, cross.z - pin.z)).toBeCloseTo(
          S9_MOTION.connectingLength,
          9,
        );
        expect(cross.x).toBeLessThan(S9.cylinderRear);
      }
    }
  });

  it.each(variants)('baut die Variante %s ohne doppelte Teile', (variant) => {
    const parts = placedS9Parts(0, variant);
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
    const moving = placedS9MovingParts(0, { rotation: 0.4 }, variant);
    expect(moving.length).toBeGreaterThan(0);
    expect(moving.every(isS9MovingPart)).toBe(true);
    const expected = placedS9Parts(0, variant, { rotation: 0.4 }).filter(
      (part) =>
        part.shapes.length &&
        isS9MovingPart(part) &&
        !(variant === 'chassis' && part.id === 's9:reverser'),
    );
    expect(moving.map((p) => p.id)).toEqual(expected.map((p) => p.id));
  });

  it('führt Wasser, Kohle und Sand an die gezeichneten Einfüllstellen', () => {
    const pose = { x: 0, y: 0, angle: 0 };
    const at = (anchors: { position: { x: number; z: number } }[]) => {
      expect(anchors).toHaveLength(1);
      return anchors[0].position;
    };
    const model = 'Preußische S 9';
    expect(at(waterFillingAnchors(model, pose)).x).toBeCloseTo(-9.45, 6);
    expect(at(coalFillingAnchors(model, pose)).x).toBeLessThan(S9.joint);
    expect(at(sandFillingAnchors(model, pose)).x).toBeCloseTo(S9.sandX, 6);
  });

  it('stellt Lokführer rechts und Heizer links ins Führerhaus', () => {
    const crew = s9CrewAnchors();
    expect(crew['crew:driver'].y).toBeGreaterThan(0);
    expect(crew['crew:fireman'].y).toBeLessThan(0);
    for (const p of Object.values(crew)) {
      expect(p.x).toBeGreaterThan(S9.cabRear);
      expect(p.x).toBeLessThan(S9.cabFront);
    }
    for (const toward of [1, -1] as const)
      expect(
        locomotivePersonnel({ model: 'Preußische S 9' }, true, toward).length,
      ).toBeGreaterThan(0);
  });

  it('setzt die Laternen auf die Pufferbohlen', () => {
    expect(s9LampPosition(1, 1).x).toBe(S9.front);
    expect(s9LampPosition(-1, -1).x).toBe(S9.rear);
  });

  it('klappt Sand- und Wasserdeckel nach oben auf', () => {
    const lids = [...s9Boiler(), ...s9Tender()].filter((p) =>
      /:(sand-lid|water-lid)$/.test(p.id),
    );
    expect(lids.map((p) => p.id).toSorted()).toEqual([
      's9:sand-lid',
      's9:water-lid',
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
    const open = s9Hatches(lids, { rotation: 0, sand: 1, water: 1 });
    for (const id of ['s9:sand-lid', 's9:water-lid'])
      expect(top(open, id)).toBeGreaterThan(top(lids, id) + 0.15);
    expect(s9Hatches(lids, { rotation: 0 })).toEqual(lids);
  });
});
