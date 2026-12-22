import { ITV } from '../shared/itv-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
export function itvTrack(s: GameState, v: Vehicle) {
  const { front, rear, angle } = bogieTrackPose(s, v, ITV.pivot);
  const relative = (a: number) =>
    Math.atan2(Math.sin(a - angle), Math.cos(a - angle));
  return { front: relative(front.angle), rear: relative(rear.angle) };
}
