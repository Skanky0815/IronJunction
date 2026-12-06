import type { GameState, Vehicle } from '../shared/types';
import { P8_ART_CENTER, P8_TENDER_GAP } from '../shared/p8-geometry';
import { bogieTrackPose } from './cc-track-pose';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { P8 } from './p8-spec';
export function p8TrackMotion(
  s: GameState,
  v: Vehicle,
  part: 'engine' | 'tender',
) {
  const pose = vehiclePartPoses(s, v.id).find((p) => p.partId === part)!;
  if (part === 'engine') {
    const bogie = localBogie(s, v, pose, P8.leadingCenter, 1.1);
    return { leadingYaw: bogie.angle, leadingShift: bogie.shift };
  }
  const [rear, front] = P8.tenderBogieCenters.map((center) =>
    localBogie(s, v, pose, center - P8_TENDER_GAP, 0.9),
  );
  return {
    tenderRearYaw: rear.angle,
    tenderFrontYaw: front.angle,
    tenderRearShift: rear.shift,
    tenderFrontShift: front.shift,
  };
}
function localBogie(
  s: GameState,
  v: Vehicle,
  pose: ReturnType<typeof vehiclePartPoses>[number],
  center: number,
  pivot: number,
) {
  const target = bogieTrackPose(s, v, pivot, center - P8_ART_CENTER);
  const dx = target.x - pose.x,
    dy = target.y - pose.y;
  return {
    angle: Math.atan2(
      Math.sin(target.angle - pose.angle),
      Math.cos(target.angle - pose.angle),
    ),
    shift: {
      x:
        dx * Math.cos(pose.angle) +
        dy * Math.sin(pose.angle) -
        (center - P8_ART_CENTER - pose.center),
      y: -dx * Math.sin(pose.angle) + dy * Math.cos(pose.angle),
    },
  };
}
