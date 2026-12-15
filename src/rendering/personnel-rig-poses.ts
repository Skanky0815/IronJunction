import type { RigAngles } from './personnel-rig';

const limb = (swing: number, bend: number) => ({ swing, bend });

export const STAND_RIG: RigAngles = {
  lean: 0.04,
  legs: [limb(0.03, 0.04), limb(-0.03, 0.04)],
  arms: [limb(0.05, 0.12), limb(-0.03, 0.12)],
};

export const DUCK_RIG: RigAngles = {
  lean: 1,
  legs: [limb(1.15, 2), limb(0.9, 1.7)],
  arms: [limb(0.6, 0.6), limb(0.7, 0.5)],
};

export const COUPLE_RIG: RigAngles = {
  lean: 0.7,
  legs: [limb(0.35, 0.7), limb(0.55, 0.8)],
  arms: [limb(1.15, 0.3), limb(1.05, 0.35)],
};

export function walkRig(phase: number): RigAngles {
  const w = 2 * Math.PI * phase;
  const leg = (offset: number) => {
    const a = w + offset;
    return limb(0.32 * Math.sin(a), 0.08 + 0.6 * Math.max(0, Math.cos(a)));
  };
  return {
    lean: 0.07,
    legs: [leg(0), leg(Math.PI)],
    arms: [limb(-0.25 * Math.sin(w), 0.25), limb(0.25 * Math.sin(w), 0.25)],
  };
}

export const STEP_RIG: RigAngles = {
  lean: 0.05,
  legs: [limb(0.05, 0.05), limb(-0.05, 0.05)],
  arms: [limb(2.3, 0.5), limb(1.6, 0.6)],
};

export const STEP_DOWN_RIG: RigAngles = {
  lean: 0.15,
  legs: [limb(0.5, 1.3), limb(-0.25, 0.1)],
  arms: [limb(2, 0.6), limb(1.3, 0.7)],
};

export function ridingRig(side: number): RigAngles {
  return {
    lean: -0.09,
    look: (Math.sign(side) * Math.PI) / 2,
    legs: [limb(0.06, 0.12), limb(0.06, 0.12)],
    arms: [limb(-1.35, 2.26), limb(0.03, 0.18)],
  };
}
