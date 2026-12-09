import { expect, it } from 'vitest';
import { SSML } from '../../src/rendering/ssml-spec';
import { ssmlAnchors, placedSsml } from '../../src/rendering/ssml-model';
import { ssmlTrackPose } from '../../src/rendering/ssml-vehicle';
import { nearest } from '../../src/simulation/geometry';
import { wagonCurve } from '../helpers/wagon-levels';
import { createWheelPhases } from '../../src/rendering/wheel-motion';
import { assemblyAnchor } from '../../src/rendering/modular/assembly';
it('keeps buffers, bogie centres and four wheel contacts at the accepted metric positions', () => {
  const a = ssmlAnchors(),
    p = placedSsml();
  expect(a['buffer:1:1'].x - a['buffer:-1:1'].x).toBeCloseTo(17.1);
  expect(a['bogie:1'].x - a['bogie:-1'].x).toBeCloseTo(10);
  for (const end of [-1, 1])
    for (const axle of [-1, 1]) {
      expect(
        assemblyAnchor(p, `ssml:bogie:${end}:axle:${axle}`, 'rail:1'),
      ).toMatchObject({ x: end * 5 + axle, y: 0.75, z: 0 });
    }
});
it('keeps rigid bogies over the rails in both orientations through the curve', () => {
  const { s, vehicles } = wagonCurve('e2e-wagen-ssml');
  for (const v of vehicles.filter((v) => v.model === SSML.model)) {
    const pose = ssmlTrackPose(s, v);
    expect(
      Math.hypot(pose.front.x - pose.rear.x, pose.front.y - pose.rear.y),
    ).toBeCloseTo(10, 4);
    for (const pivot of [pose.front, pose.rear])
      for (const axle of [-1, 1]) {
        const p = {
          x: pivot.x + Math.cos(pivot.angle) * axle,
          y: pivot.y + Math.sin(pivot.angle) * axle,
        };
        expect(
          nearest(s.network.edges.bogen.geometry, p).separation,
        ).toBeLessThan(0.01);
      }
  }
});
it('rolls the 940 mm wheels by actual distance and keeps them still while paused', () => {
  const { s } = wagonCurve('e2e-wagen-ssml'),
    v = s.vehicles['bogen-1-ssml'];
  v.facing = 1;
  const wheels = createWheelPhases();
  wheels.advance(s);
  v.mileage += 0.001;
  wheels.advance(s);
  expect(wheels.phase(v.id)).toBeCloseTo(-1 / 0.47);
  const phase = wheels.phase(v.id);
  wheels.advance(s);
  expect(wheels.moved(v.id)).toBe(false);
  expect(wheels.phase(v.id)).toBe(phase);
});
