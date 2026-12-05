import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { heightOffset } from './modular/assembly';
import { distantHead } from './distant-signal-projection';
import { semaphoreHead } from './semaphore-projection';
import { TRACK_BED_WIDTH } from './track-style';
import type { Network, Signal } from '../shared/types';
import { offsetSample } from '../simulation/geometry';
import { groundSignalVariant, groundSignalHead } from './ground-signal-model';
export const COMBINED_SIGNAL_GAP = 1;
export const OPPOSED_SIGNAL_GAP = 3;
export const SIGNAL_READABLE_TWIST = (3 * Math.PI) / 8;
export const SIGNAL_MAX_YAW = Math.PI / 3;
export type SignalPose = {
  ground: { x: number; y: number; angle: number };
  travel: number;
  yaw: number;
};
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
export function signalTravelAngle(trackAngle: number, direction: 1 | -1) {
  return wrap(direction === 1 ? trackAngle : trackAngle + Math.PI);
}
export const signalWorldYaw = (travel: number) => wrap(travel + Math.PI / 2);
export function signalDisplayYaw(travel: number) {
  const turn = wrap(travel + Math.PI / 2),
    lean = Math.abs(turn) - SIGNAL_READABLE_TWIST;
  return Math.sign(turn) * Math.max(0, Math.min(SIGNAL_MAX_YAW, lean));
}
function combinedMain(n: Network, s: Signal) {
  if (s.kind !== 'ground' || !s.trainControlledBy) return undefined;
  const main = n.signals.find(
    (c) => c.id === s.trainControlledBy && c.kind === 'semaphore',
  );
  return main &&
    main.position.edgeId === s.position.edgeId &&
    main.position.direction === s.position.direction
    ? main
    : undefined;
}
function opposed(n: Network, s: Signal) {
  return (
    s.kind !== 'ground' &&
    n.signals.some(
      (o) =>
        o.kind !== 'ground' &&
        o.position.edgeId === s.position.edgeId &&
        o.position.direction !== s.position.direction &&
        Math.abs(o.position.distance - s.position.distance) <
          OPPOSED_SIGNAL_GAP / 2,
    )
  );
}
export function signalDisplayDistance(n: Network, s: Signal) {
  const { distance, direction } = s.position,
    main = combinedMain(n, s);
  const shifted = main
    ? main.position.distance - direction * COMBINED_SIGNAL_GAP
    : opposed(n, s)
      ? distance + (direction * OPPOSED_SIGNAL_GAP) / 2
      : distance;
  const length = n.edges[s.position.edgeId].geometry.length;
  return Math.max(0, Math.min(length, shifted));
}
const poses = new Map<string, SignalPose>();
function poseKey(n: Network, s: Signal) {
  const { edgeId, distance, direction } = s.position;
  return `${s.id}/${s.kind}/${edgeId}/${distance}/${direction}/${n.edges[edgeId].geometry.length}`;
}
export function signalPose(n: Network, s: Signal): SignalPose {
  const key = poseKey(n, s);
  let pose = poses.get(key);
  if (pose) return pose;
  const ground = offsetSample(
    n.edges[s.position.edgeId].geometry,
    signalDisplayDistance(n, s),
    (s.kind === 'distant' ? 4 : TRACK_BED_WIDTH / 2) * s.position.direction,
  );
  const travel = signalTravelAngle(ground.angle, s.position.direction);
  pose = { ground, travel, yaw: signalWorldYaw(travel) };
  poses.set(key, pose);
  return pose;
}
export const signalPoint = (n: Network, s: Signal) => signalPose(n, s).ground;
export function groundSignalPlacement(n: Network, s: Signal) {
  const { ground, yaw } = signalPose(n, s);
  return { ground, yaw, variant: groundSignalVariant(s) };
}
export function mainSignalPlacement(n: Network, s: Signal) {
  const { ground, yaw } = signalPose(n, s);
  return { ground, yaw, arms: s.arms ?? 2 };
}
export function distantSignalPlacement(n: Network, s: Signal) {
  const { ground, yaw } = signalPose(n, s);
  return { ground, yaw };
}
function headOffset(n: Network, s: Signal) {
  const { yaw } = signalPose(n, s);
  if (s.kind === 'distant') return distantHead(yaw);
  if (s.kind === 'semaphore') return semaphoreHead(yaw);
  return groundSignalHead(groundSignalVariant(s), yaw);
}
export const SIGNAL_SOCKET = 0.15;
export const signalLift = (n: Network, s: Signal) =>
  bedHeight(n, signalPoint(n, s)) + SIGNAL_SOCKET;
export function signalHeadPoint(n: Network, s: Signal) {
  const p = signalPoint(n, s),
    head = headOffset(n, s),
    up = heightOffset(signalLift(n, s));
  return { x: p.x + head.x + up.x, y: p.y + head.y + up.y };
}
