import { expect, it } from 'vitest';
import { bogieTrackPose } from '../../src/rendering/cc-track-pose';
import { SnapshotInterpolator } from '../../src/rendering/interpolation';
import { cacheSnapshotPoses } from '../../src/rendering/pose-cache';
import { PW4 } from '../../src/rendering/pw4-spec';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { level } from '../../src/test-levels/levels/e2e-pw4-kurve';

it('teilt Kurvenpositionen nur für denselben Stand und dieselben Maße', () => {
  const s = level.build();
  const v = s.vehicles['pw4-coach-5'];
  const expected = renderVehiclePoses(s);
  cacheSnapshotPoses(s);
  const poses = renderVehiclePoses(s);
  expect(poses).toEqual(expected);
  expect(renderVehiclePoses(s)).toBe(poses);
  const pose = bogieTrackPose(s, v, PW4.bogie);
  expect(bogieTrackPose(s, v, PW4.bogie)).toBe(pose);
  expect(bogieTrackPose(s, v, PW4.bogie, 1)).not.toEqual(pose);
  expect(bogieTrackPose(s, v, PW4.bogie, 0)).toEqual(pose);
  expect(bogieTrackPose(s, v, PW4.bogie / 2)).not.toEqual(pose);
  const next = {
    ...s,
    consists: s.consists.map((c) => ({ ...c, head: c.head + 1 })),
  };
  cacheSnapshotPoses(next);
  expect(renderVehiclePoses(next)).not.toEqual(poses);
  expect(bogieTrackPose(next, v, PW4.bogie)).not.toEqual(pose);
});

it('übernimmt einen neuen Snapshot auch bei gleicher Darstellungszeit', () => {
  const frames = new SnapshotInterpolator();
  const s = level.build();
  s.consists[0].speed = 1;
  frames.push(s);
  const next = structuredClone(s);
  next.time += 0.05;
  next.consists[0].head += 0.05;
  next.paused = true;
  frames.push(next);
  const first = frames.frame(0);
  expect(first?.consists[0].head).toBe(s.consists[0].head);
  expect(frames.frame(0)).toBe(first);
  const replacement = structuredClone(next);
  replacement.vehicles['pw4-coach-5'].load = 1;
  frames.push(replacement);
  expect(frames.frame(0)?.vehicles['pw4-coach-5'].load).toBe(1);
});
