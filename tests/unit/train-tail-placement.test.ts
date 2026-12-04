import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  reverseConsist,
  splitConsist,
} from '../../src/simulation/engine-coupling';
import { trainTailPlacements } from '../../src/rendering/train-tail-placement';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { placedG10Parts } from '../../src/rendering/g10-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';

function train() {
  const s = createWorld();
  const c = s.consists.find((c) => c.vehicleIds.includes('lok-01'))!;
  const edge = Object.values(s.network.edges).sort(
    (a, b) => b.geometry.length - a.geometry.length,
  )[0];
  c.path = [{ edgeId: edge.id, direction: 1 }];
  c.head = edge.geometry.length / 2;
  c.vehicleIds = ['lok-01', 'wagen-04'];
  c.movementMode = 'train';
  c.speed = 0;
  c.target = null;
  s.consists = [c];
  return { s, c };
}

describe('Tageszeichen am wirklichen Zugschluss', () => {
  it('zeichnet am letzten Wagen dieselben drei Zeichen bei beiden Fahrzeugausrichtungen', () => {
    const { s } = train();
    for (const facing of [-1, 1] as const) {
      s.vehicles['wagen-04'].facing = facing;
      const [tail] = trainTailPlacements(s);
      expect(tail.vehicleId).toBe('wagen-04');
      expect(tail.end).toBe(-facing);
      expect(tail.parts.filter((p) => p.id.includes('upper'))).toHaveLength(2);
      expect(tail.parts.filter((p) => p.id.endsWith('disc'))).toHaveLength(1);
      expect(tail.parts.every((p) => p.origin.x * facing < 0)).toBe(true);
    }
  });

  it('wechselt nach echtem Richtungswechsel zum neuen letzten Fahrzeug', () => {
    const { s, c } = train();
    c.vehicleIds = ['wagen-05', 'lok-01', 'wagen-04'];
    const facing = s.vehicles['wagen-05'].facing;
    expect(trainTailPlacements(s)[0].vehicleId).toBe('wagen-04');
    reverseConsist(s, c);
    expect(trainTailPlacements(s)[0].vehicleId).toBe('wagen-05');
    expect(trainTailPlacements(s)[0].end).toBe(facing);
  });

  it('entfernt nach dem Teilen die Zeichen sowohl am abgetrennten Wagen als auch an der einzelnen Lok', () => {
    const { s, c } = train();
    splitConsist(s, c, { type: 'split', consistId: c.id, after: 1 });
    expect(trainTailPlacements(s)).toEqual([]);
    c.movementMode = 'shunt';
    expect(trainTailPlacements(s)).toEqual([]);
    c.movementMode = 'train';
    c.offstage = 'east';
    expect(trainTailPlacements(s)).toEqual([]);
  });

  it('zeichnet auch bei einer G8.1 allein oder als letztem Fahrzeug keine Wagen-Tafeln', () => {
    const { s, c } = train();
    s.vehicles['lok-01'].model = 'Preußische G 8.1';
    s.vehicles['lok-01'].length = 18.29;
    c.vehicleIds = ['lok-01'];
    expect(trainTailPlacements(s)).toEqual([]);
    c.vehicleIds = ['wagen-04', 'lok-01'];
    expect(trainTailPlacements(s)).toEqual([]);
  });

  it('blendet die Tafeln eines ganzen Wagenzugs beim Rangieren und außerhalb der Karte aus', () => {
    const { s, c } = train();
    c.movementMode = 'shunt';
    expect(trainTailPlacements(s)).toEqual([]);
    c.movementMode = 'train';
    c.offstage = 'east';
    expect(trainTailPlacements(s)).toEqual([]);
  });

  it('nutzt die vorhandenen G10-Halter einschließlich der schmaleren Wagentiefe', () => {
    const { s } = train();
    const v = s.vehicles['wagen-04'];
    const parts = placedG10Parts(v.brakeCab ? 'closed' : 'plain');
    const anchors = vehicleTailAnchors(v, -1);
    expect(anchors.upper).toEqual([
      assemblyAnchor(parts, 'g10', 'tailRearLeft'),
      assemblyAnchor(parts, 'g10', 'tailRearRight'),
    ]);
    expect(anchors.disc.y).toBe(0.875);
    expect(anchors.disc.z).toBe(1.04);
  });
});
