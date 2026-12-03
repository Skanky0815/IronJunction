export const GROUND_SIGNAL_TRAVEL = 0.7;
export const GROUND_SIGNAL_SETTLE = 0.6;
export const GROUND_SIGNAL_DURATION =
  GROUND_SIGNAL_TRAVEL + GROUND_SIGNAL_SETTLE;
export const GROUND_SIGNAL_CLEAR = Math.PI / 4;
export type GroundSignalMotion = {
  angle: number;
  from: number;
  target: number;
  elapsed: number;
};
export const groundSignalMotion = (clear: boolean): GroundSignalMotion => {
  const target = clear ? GROUND_SIGNAL_CLEAR : 0;
  return {
    angle: target,
    from: target,
    target,
    elapsed: GROUND_SIGNAL_DURATION,
  };
};
export function groundSignalAngle(
  from: number,
  target: number,
  elapsed: number,
  reduced = false,
) {
  if (reduced || elapsed >= GROUND_SIGNAL_DURATION) return target;
  if (elapsed < GROUND_SIGNAL_TRAVEL) {
    const t = Math.max(0, elapsed / GROUND_SIGNAL_TRAVEL);
    return from + (target - from) * t * t * (3 - 2 * t);
  }
  const u = (elapsed - GROUND_SIGNAL_TRAVEL) / GROUND_SIGNAL_SETTLE;
  return (
    target +
    Math.sign(target - from) * 0.018 * Math.sin(u * Math.PI * 4) * (1 - u) ** 3
  );
}
export function advanceGroundSignal(
  motion: GroundSignalMotion,
  clear: boolean,
  dt: number,
  snap = false,
) {
  const target = clear ? GROUND_SIGNAL_CLEAR : 0;
  if (target !== motion.target) {
    motion.from = motion.angle;
    motion.target = target;
    motion.elapsed = 0;
  }
  motion.elapsed = snap
    ? GROUND_SIGNAL_DURATION
    : Math.min(
        GROUND_SIGNAL_DURATION,
        motion.elapsed + Math.max(0, Math.min(0.1, dt)),
      );
  motion.angle = groundSignalAngle(motion.from, target, motion.elapsed);
  return motion;
}
