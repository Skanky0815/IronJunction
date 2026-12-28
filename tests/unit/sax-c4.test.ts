import { expect, it } from 'vitest';
import { describe } from 'vitest';
import {
  saxC13Preview,
  saxABPreview,
  saxAB97Preview,
  saxBC97Preview,
  saxBCPreview,
  saxC4Preview,
  saxOnePreview,
} from '../../src/review/sax-c4-preview';
import { vehicleBrakemanParts } from '../../src/rendering/vehicle-brakeman';
import { ccDoorDrives } from '../../src/rendering/cc-motion';
import { placedCcParts } from '../../src/rendering/cc-model';
import { ccSeatSlots } from '../../src/rendering/cc-interior';
import { axlesOf } from '../../src/ui/sound/rolling-axles';
describe.each([
  ['sax3322', saxC4Preview, 7.825, 5.675, [0, 0, 80], 20],
  ['saxOne', saxOnePreview, 7.825, 5.675, [0, 0, 80], 20],
  ['saxAB97', saxAB97Preview, 6, 3.5, [6, 30, 0], 12],
  ['saxBC97', saxBC97Preview, 7, 4.5, [0, 18, 40], 16],
  ['saxBC', saxBCPreview, 7.325, 5.175, [0, 24, 40], 18],
  ['saxC13', saxC13Preview, 6.575, 4.425, [0, 0, 72], 18],
  ['saxAB', saxABPreview, 8.025, 5.875, [12, 36, 0], 16],
] as const)('%s', (variant, preview, outer, inner, seats, count) => {
  it('mounts the brakeman and uses both bogies for joint sounds', () => {
    const v = preview();
    expect(vehicleBrakemanParts(v, 1).length).toBeGreaterThan(0);
    const axles = axlesOf(v);
    expect(axles).toHaveLength(4);
    [-outer, -inner, inner, outer].forEach((x, i) =>
      expect(axles[i]).toBeCloseTo(x),
    );
    const slots = ccSeatSlots(variant);
    expect(
      ['1', '2', '3'].map((k) => slots.filter((s) => s.klass === k).length),
    ).toEqual(seats);
  });
  it.each([-1, 1])(
    'moves class plates with the platform doors on side %s',
    (side) => {
      const drives = ccDoorDrives(variant, {
        door: 1,
        doorSide: side,
        wheelAngle: 0,
      });
      const parts = placedCcParts(variant, 0, drives);
      const doors = parts.filter((p) => p.id.startsWith('cc:door:'));
      expect(doors).toHaveLength(count);
      for (const d of doors) {
        expect(d.anchors?.class.z).toBeCloseTo(0.325);
        expect(d.angle !== 0).toBe(d.id.startsWith('cc:door:' + side + ':'));
      }
    },
  );
});
