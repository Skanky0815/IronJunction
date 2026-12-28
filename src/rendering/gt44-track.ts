import { GT44 } from '../shared/gt44-geometry';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
export function malletPose(s: GameState, v: Vehicle) {
  const pivot = GT44.spacing / 2;
  const { rear, front } = bogieTrackPose(s, v, pivot);
  const angle = rear.angle;
  const delta = front.angle - angle;
  return {
    x: rear.x + pivot * Math.cos(angle),
    y: rear.y + pivot * Math.sin(angle),
    angle,
    joint: Math.atan2(Math.sin(delta), Math.cos(delta)),
  };
}
