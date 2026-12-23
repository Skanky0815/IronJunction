import { expect, it } from 'vitest';
import { Matrix4, Vector3 } from 'three';
import { placeModel } from '../../src/rendering/three/three-placement';
import { renderPartPoses } from '../../src/rendering/vehicle-grade';
import { level } from '../../src/test-levels/levels/westhafen-grossbetrieb';

it('lifts both halves of each express locomotive onto the station deck', () => {
  const s = level.build();
  for (const id of ['lok-p1', 'lok-p2']) {
    const parts = renderPartPoses(s, id);
    expect(parts.map((p) => [p.partId, p.trackHeight, p.pitch])).toEqual([
      ['engine', 6, 0],
      ['tender', 6, 0],
    ]);
  }
});

it.each([1, -1] as const)(
  'pitches the locomotive and tender independently facing %i',
  (facing) => {
    const s = level.build();
    const c = s.consists.find((c) => c.id === 'p1')!;
    const v = s.vehicles[c.vehicleIds[0]];
    v.facing = facing;
    const center = c.head - v.length / 2 - facing;
    s.network.edges.p1.geometry.profile = [
      [center, 0],
      [center + 100, 3],
    ];
    const [engine, tender] = renderPartPoses(s, v.id);
    const [up, flat] = facing === 1 ? [engine, tender] : [tender, engine];
    expect(Math.tan(up.pitch)).toBeCloseTo(facing * 0.03, 5);
    expect(Math.abs(flat.pitch)).toBeLessThan(0.002);
  },
);

it('pitches wheel centres after wheel rotation and before yaw', () => {
  const matrix = new Matrix4();
  const pitch = Math.atan(0.03);
  placeModel(
    matrix,
    { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
    {
      uLift: 6,
      uPitch: pitch,
      uPlace: new Float32Array([0, 0, Math.PI / 2, 1]),
      uRoll: new Float32Array([0, 1, 3, 0.5]),
    },
  );
  const axle = new Vector3(3, 0, 0.5).applyMatrix4(matrix);
  expect(axle.x).toBeCloseTo(0);
  expect(axle.y).toBeCloseTo(3 * Math.cos(pitch) - 0.5 * Math.sin(pitch));
  expect(axle.z).toBeCloseTo(6 + 3 * Math.sin(pitch) + 0.5 * Math.cos(pitch));
});
