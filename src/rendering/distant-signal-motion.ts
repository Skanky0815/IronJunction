import {
  groundSignalAngle,
  GROUND_SIGNAL_DURATION,
} from './ground-signal-motion';
import type { GroundSignalMotion } from './ground-signal-motion';

export const DISTANT_DURATION = GROUND_SIGNAL_DURATION;
export function distantMotion(clear: boolean): GroundSignalMotion {
  const target = clear ? Math.PI / 2 : 0;
  return { angle: target, from: target, target, elapsed: DISTANT_DURATION };
}
export function advanceDistant(
  motion: GroundSignalMotion,
  clear: boolean,
  dt: number,
  snap = false,
) {
  const target = clear ? Math.PI / 2 : 0;
  if (target !== motion.target) {
    motion.from = motion.angle;
    motion.target = target;
    motion.elapsed = 0;
  }
  motion.elapsed = snap
    ? DISTANT_DURATION
    : Math.min(
        DISTANT_DURATION,
        motion.elapsed + Math.max(0, Math.min(0.1, dt)),
      );
  motion.angle = groundSignalAngle(motion.from, target, motion.elapsed);
  return motion;
}
