import { groundSignalAngle } from './ground-signal-motion';
import {
  SEMAPHORE_LOWER_DELAY,
  SEMAPHORE_DURATION,
  semaphoreArmAngles,
} from './semaphore-arms';
import type { SemaphoreAspect } from './semaphore-model';
export type SemaphoreMotion = {
  angles: number[];
  from: number[];
  targets: number[];
  aspect: SemaphoreAspect;
  elapsed: number;
};
export function semaphoreMotion(
  arms: 1 | 2,
  aspect: SemaphoreAspect,
): SemaphoreMotion {
  const angles = semaphoreArmAngles(arms, aspect, null);
  return {
    angles,
    from: [...angles],
    targets: [...angles],
    aspect,
    elapsed: SEMAPHORE_DURATION,
  };
}
export function advanceSemaphore(
  motion: SemaphoreMotion,
  aspect: SemaphoreAspect,
  dt: number,
  snap = false,
) {
  if (motion.aspect !== aspect) retargetSemaphore(motion, aspect);
  motion.elapsed = snap
    ? SEMAPHORE_DURATION
    : Math.min(
        SEMAPHORE_DURATION,
        motion.elapsed + Math.max(0, Math.min(0.1, dt)),
      );
  motion.angles = motion.targets.map((target, i) => {
    const delay = aspect === 'diverging' && i === 1 ? SEMAPHORE_LOWER_DELAY : 0;
    return snap
      ? target
      : groundSignalAngle(
          motion.from[i],
          target,
          Math.max(0, motion.elapsed - delay),
        );
  });
  return motion;
}

function retargetSemaphore(motion: SemaphoreMotion, aspect: SemaphoreAspect) {
  motion.from = [...motion.angles];
  motion.targets = semaphoreArmAngles(
    motion.angles.length as 1 | 2,
    aspect,
    null,
  );
  motion.aspect = aspect;
  motion.elapsed = 0;
}
