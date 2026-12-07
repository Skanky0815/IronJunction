import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import { flatWagonSpec } from './flat-wagon-spec';
import { flatWagonVariant } from './flat-wagon-vehicle';
export function flatWagonTrackPose(s: GameState, v: Vehicle) {
  const spec = flatWagonSpec(flatWagonVariant(v)!);
  const pose = bogieTrackPose(s, v, spec.axleBase / 2, -spec.shift);
  return {
    x: pose.x + Math.cos(pose.angle) * spec.shift,
    y: pose.y + Math.sin(pose.angle) * spec.shift,
    angle: pose.angle,
  };
}
