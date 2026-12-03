import { COAL_POUR } from '../simulation/coal-service';
import type { Vec3 } from './modular/assembly';
import { COAL_CRANE_REACH } from './coal-bunker-model';
export const COAL_CYCLE_DURATION = 30;
export type CoalPhase =
  | 'rest'
  | 'load'
  | 'lift'
  | 'swing'
  | 'lower'
  | 'pour'
  | 'return'
  | 'empty'
  | 'unreachable';
export type CoalFrame = {
  phase: CoalPhase;
  angle: number;
  bucketZ: number;
  tilt: number;
  loaded: boolean;
  pouring: boolean;
  target: Vec3 | null;
};
const smooth = (t: number) => {
  const u = Math.max(0, Math.min(1, t));
  return u * u * (3 - 2 * u);
};
const REST_ANGLE = -Math.PI / 2;
function phaseAt(t: number): CoalPhase {
  const phases: [number, CoalPhase][] = [
    [3, 'load'],
    [8, 'lift'],
    [14, 'swing'],
    [19, 'lower'],
    [22, 'pour'],
    [30, 'return'],
  ];
  return phases.find(([end]) => t < end)?.[1] ?? 'rest';
}
function motionAt(t: number, z: number) {
  const swing =
    t < 8
      ? 0
      : t < 14
        ? smooth((t - 8) / 6)
        : t < 24
          ? 1
          : 1 - smooth((t - 24) / 4);
  const lower =
    t < 14
      ? 0
      : t < 19
        ? smooth((t - 14) / 5)
        : t < 22
          ? 1
          : 1 - smooth((t - 22) / 2);
  const high = 4.6,
    low = z + 0.8;
  const bucketZ =
    t < 8
      ? 2.46 + (high - 2.46) * smooth((t - 3) / 5)
      : t > 28
        ? high + (2.46 - high) * smooth((t - 28) / 2)
        : high + (low - high) * lower;
  const tilt = tippingAt(t);
  return { swing, bucketZ, tilt };
}
function movingFrame(t: number, target: Vec3): CoalFrame {
  const aim = Math.atan2(target.y, target.x),
    delta = Math.atan2(Math.sin(aim - REST_ANGLE), Math.cos(aim - REST_ANGLE));
  const { swing, bucketZ, tilt } = motionAt(t, target.z),
    phase = phaseAt(t);
  return {
    phase,
    angle: REST_ANGLE + delta * swing,
    bucketZ,
    tilt,
    loaded: t < COAL_POUR.end,
    pouring: phase === 'pour' && t >= COAL_POUR.start && t < COAL_POUR.end,
    target,
  };
}
export function coalTimeline(
  elapsed: number | null,
  target: Vec3 | null,
  fill: number,
): CoalFrame {
  const rest: CoalFrame = {
    phase: 'rest',
    angle: REST_ANGLE,
    bucketZ: 2.46,
    tilt: 0,
    loaded: fill > 0,
    pouring: false,
    target,
  };
  if (elapsed === null) return rest;
  if (fill <= 0) return { ...rest, phase: 'empty', loaded: false };
  if (
    !target ||
    Math.abs(Math.hypot(target.x, target.y) - COAL_CRANE_REACH) > 0.35 ||
    target.z > 3.7 ||
    target.z < 0
  )
    return { ...rest, phase: 'unreachable' };
  return movingFrame(
    Math.max(0, Math.min(COAL_CYCLE_DURATION, elapsed)),
    target,
  );
}

function tippingAt(t: number) {
  return t >= 19 && t < 24
    ? 1.8 * smooth((t - 19) / 2) * (1 - smooth((t - 22) / 2))
    : 0;
}
