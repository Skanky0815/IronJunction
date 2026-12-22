import { expect, it } from 'vitest';
import { placedBay243 } from '../../src/rendering/bay243';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
import { levels } from '../../src/test-levels/levels/bay243';
import { BAY243 } from '../../src/shared/bay243';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import {
  vehicleBrakemanParts,
  vehicleBrakemanPose,
} from '../../src/rendering/vehicle-brakeman';
import {
  mountAlong,
  shunterWagon,
} from '../../src/simulation/shunter-uncoupling';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { reverseConsist } from '../../src/simulation/engine-coupling';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';

it.each([0, Math.PI])(
  'Blatt 243.1 hält Radsatz- und Puffermaße bei Winkel %s ein',
  (angle) => {
    const parts = placedBay243(angle);
    const anchor = (id: string) => assemblyAnchor(parts, 'bay243', id)!;
    const axles = parts.filter((p) => p.id.startsWith('bay243:axle:'));
    expect(axles).toHaveLength(2);
    expect(Math.abs(axles[0].position.x - axles[1].position.x)).toBeCloseTo(5);
    expect(anchor('buffer:1:1').x - anchor('buffer:-1:1').x).toBeCloseTo(
      Math.cos(angle) * 8.424,
    );
    expect(anchor('wheel:1:1').z).toBe(0);
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
  },
);
it('ordnet den bayerischen Begleitwagen der Probefahrt zu', () => {
  const state = levels()[0].build();
  expect(state.vehicles['pwg-1']).toMatchObject({
    model: BAY243.model,
    length: 8.424,
    administration: 'bayern',
    facing: -1,
  });
});
it.each([
  [1, 1],
  [2, -1],
] as const)('setzt den Rangierer auf den äußeren Tritt %i', (index, end) => {
  const s = levels()[index].build(),
    c = s.consists[0],
    v = s.vehicles['pwg-1'];
  const mount = shunterWagon(s, c)!;
  expect(mount).toMatchObject({ id: v.id, end });
  const a = shunterAnchor(v, end)!;
  expect(a).toMatchObject({ x: end * 3.48, y: end * 1.48, z: 0.68 });
  expect(mountAlong(s, c.vehicleIds, mount)).toBeCloseTo(
    v.length / 2 - a.x * v.facing,
  );
});
it('hält den Bremser bei Richtungswechsel in der Kanzel', () => {
  const s = levels()[0].build(),
    c = s.consists[0],
    v = s.vehicles['pwg-1'];
  const pose = () => vehicleBrakemanPose(s, v, { x: 0, y: 0, angle: 0 });
  const before = pose();
  expect(trainBrakemen(s, c).map((b) => b.vehicleId)).toContain(v.id);
  expect(vehicleBrakemanParts(v, -1).length).toBeGreaterThan(0);
  const eye = brakeCabMount(placedBay243())!.eye;
  expect(eye.z).toBeGreaterThan(3.61);
  expect(eye.z).toBeLessThan(3.905);
  reverseConsist(s, c);
  expect(pose().x).toBeCloseTo(before.x, 4);
  expect(pose().y).toBeCloseTo(before.y, 4);
});
