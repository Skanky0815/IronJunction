import { describe, expect, it } from 'vitest';
import { placedG81Parts } from '../../src/rendering/g81-model';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { g81GameSetup } from '../../src/review/g81-game-setup';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { createWorld } from '../../src/simulation/world';
import { G81 } from '../../src/rendering/g81-spec';
import {
  g81CrankPin,
  g81Crosshead,
  g81ValvePoints,
} from '../../src/rendering/g81-motion-points';
import {
  initialG81Motion,
  g81GameMotion,
} from '../../src/rendering/g81-game-motion';

describe('G8.1 mit unabhängig geführtem Tender', () => {
  it.each([false, true])(
    'teilt Versorgungspunkte mit der Tendergeometrie, Kurve %s',
    (curve) => {
      const s = g81GameSetup(curve),
        poses = vehiclePartPoses(s, 'g8-01');
      const tender = poses.find((p) => p.partId === 'tender')!;
      const parts = placedG81Parts(tender.angle, 'tender');
      const local = { x: 0, y: 0, angle: 0 };
      for (const [kind, points] of [
        [
          'water:center',
          waterFillingAnchors('Preußische G 8.1', local, { tender }),
        ],
        [
          'coal:fill',
          coalFillingAnchors('Preußische G 8.1', local, { tender }),
        ],
      ] as const) {
        const model = assemblyAnchor(parts, 'g81', kind)!;
        expect(points).toHaveLength(1);
        expect(points[0].position.x).toBeCloseTo(tender.x + model.x, 9);
        expect(points[0].position.y).toBeCloseTo(tender.y + model.y, 9);
        expect(points[0].position.z).toBeCloseTo(model.z, 9);
      }
      expect(Object.keys(s.vehicles)).toEqual(
        expect.arrayContaining(Object.keys(createWorld().vehicles)),
      );
      expect(poses).toHaveLength(2);
      if (curve) expect(poses[0].angle).not.toBeCloseTo(poses[1].angle, 3);
    },
  );

  it('hält die Treibstange über beide Bewegungsrichtungen zusammen', () => {
    for (const side of [-1, 1])
      for (let i = -36; i <= 36; i++) {
        const phase = (i * Math.PI) / 18,
          pin = g81CrankPin(G81.axles[1], side, phase),
          cross = g81Crosshead(side, phase);
        expect(Math.hypot(pin.x - cross.x, pin.z - cross.z)).toBeCloseTo(
          3.04,
          9,
        );
        expect(cross.z).toBe(0.95);
        for (const p of Object.values(g81ValvePoints(side, phase)))
          expect(Number.isFinite(p.x + p.y + p.z)).toBe(true);
      }
  });

  it.each([1, -1] as const)(
    'leitet die Radphase aus der Strecke ab, Ausrichtung %s',
    (facing) => {
      const s = g81GameSetup(),
        v = s.vehicles['g8-01'];
      v.facing = facing;
      const initial = initialG81Motion(v);
      v.mileage += (2 * Math.PI * G81.radius) / 1000;
      const m = g81GameMotion(initial, v, s);
      expect(m.phase).toBeCloseTo(-facing * 2 * Math.PI, 9);
      expect(g81GameMotion(m, v, s)).toEqual(m);
    },
  );
});
