import { curveStudyPose, omkCurveTrack } from './asset-lab-omk-curve';
import type { LabAsset } from './asset-lab-state';

export const coachCurveSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'abteilwagen-kurve';
export function coachCurveDefaults(): LabAsset[] {
  return ['b3', 'c3', 'd3', 'ab3', 'bc3'].map((variant, i) => {
    const p = curveStudyPose(-12 + i * 12);
    return {
      id: `K0${i + 1}`,
      kind: `coach-model:${variant}`,
      x: p.x - 10,
      y: p.y - 12,
      angle: p.angle + (i % 2 ? Math.PI : 0),
    };
  });
}
export function coachCurveTrack(asset: LabAsset) {
  const distance = -12 + (Number(asset.id.slice(1)) - 1) * 12;
  return omkCurveTrack(
    { ...asset, x: asset.x + 10, y: asset.y + 12 },
    distance,
    12,
  );
}
