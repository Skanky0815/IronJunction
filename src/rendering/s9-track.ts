import type { GameState, Vehicle } from '../shared/types';
import { vehiclePartPoses } from '../simulation/vehicle-part-poses';
import { bogieTrackPose } from './cc-track-pose';
import type { S9Motion } from './s9-motion';
import { S9 } from './s9-spec';
import type { S9PartId } from './s9-vehicle';

export function s9TrackMotion(
  s: GameState,
  v: Vehicle,
  part: S9PartId,
): Omit<S9Motion, 'rotation'> {
  const pose = vehiclePartPoses(s, v.id).find((p) => p.partId === part)!;
  if (part === 'engine')
    return {
      leadingYaw: bogieYaw(s, v, pose, S9.leadingCenter, 1.1),
    };
  const [rear, front] = S9.tenderBogieCenters.map((center) =>
    bogieYaw(s, v, pose, center, 0.8),
  );
  return { tenderRearYaw: rear, tenderFrontYaw: front };
}

function bogieYaw(
  s: GameState,
  v: Vehicle,
  pose: ReturnType<typeof vehiclePartPoses>[number],
  center: number,
  pivot: number,
) {
  const target = bogieTrackPose(s, v, pivot, center);
  return Math.atan2(
    Math.sin(target.angle - pose.angle),
    Math.cos(target.angle - pose.angle),
  );
}
