import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import { hrmzCenterOffset } from './hrmz-vehicle';
import { isBay339, BAY339_LENGTH, BAY339_AXLE_BASE } from '../shared/bay339';
import { HRMZ } from './hrmz-spec';
const unitLength = (v: Vehicle) =>
  isBay339(v.model) ? BAY339_LENGTH : HRMZ.length;
export function hrmzTrackPose(s: GameState, v: Vehicle) {
  return bogieTrackPose(s, v, unitLength(v) / 2, hrmzCenterOffset(v));
}
export function hrmzTrackPair(s: GameState, v: Vehicle) {
  const at = (end: number) =>
    bogieTrackPose(
      s,
      v,
      (isBay339(v.model) ? BAY339_AXLE_BASE : HRMZ.axleBase) / 2,
      (end * unitLength(v)) / 2 + hrmzCenterOffset(v),
    );
  const front = at(1),
    rear = at(-1);
  if (v.brakeCab) rear.angle += Math.PI;
  return {
    front,
    rear,
    angle: Math.atan2(front.y - rear.y, front.x - rear.x),
    x: (front.x + rear.x) / 2,
    y: (front.y + rear.y) / 2,
  };
}

export function hrmzEndPose(s: GameState, v: Vehicle, end: 1 | -1) {
  const pair = hrmzTrackPair(s, v),
    p = end > 0 ? pair.front : pair.rear;
  const angle = p.angle - (end < 0 && v.brakeCab ? Math.PI : 0);
  const offset = (end * unitLength(v)) / 2 + hrmzCenterOffset(v);
  return {
    x: p.x - Math.cos(angle) * offset,
    y: p.y - Math.sin(angle) * offset,
    angle,
  };
}
