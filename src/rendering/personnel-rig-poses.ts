import { baggageRide, isBaggageRide } from './baggage-ride';
import type { Ride } from './shunter-ride';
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

function frontRide(side: number, deck: boolean, endSign: number): RigAngles {
  const sign = Math.sign(side);
  const turn = !deck && sign < 0 ? (endSign * Math.PI) / 2 : 0;
  const grip = deck
    ? limb(sign * 0.39, sign * 0.71)
    : {
        ...limb((-endSign * Math.PI) / 2, endSign * (sign > 0 ? 2.32 : 2.52)),
        wristTurn: sign > 0 ? -endSign * 0.91 : 0,
      };
  const free = limb(0.06, 0.25);
  return {
    lean: 0,
    yaw: (sign * Math.PI) / 2 + turn,
    look: -turn,
    stance: deck ? 0.105 : 0.082,
    legs: [limb(0.06, 0.12), limb(0.06, 0.12)],
    arms: deck && side < 0 ? [grip, free] : [free, grip],
  };
}

function ladderRide(side: number, style: Ride): RigAngles {
  if (style === 't18-ladder') {
    const leg = limb(0.34, 0.15);
    const hand = (s: number) => ({ ...limb(0.09, 2.06), wristTurn: s * 0.697 });
    return {
      lean: 0,
      look: (Math.sign(side) * Math.PI) / 2,
      legs: [leg, leg],
      arms: [hand(-1), hand(1)],
    };
  }
  const wide = style === 'ladder-wide';
  const leg = wide ? limb(0.23, 0.15) : limb(0.16, 0.16);
  const hand = (s: number) =>
    style === 'door-ladder'
      ? { swing: 1.02, bend: 0.55, wristTurn: s * 1.095 }
      : {
          swing: wide ? -0.26 : 0.35,
          bend: wide ? 2.45 : 1.75,
          wristTurn: s * (wide ? 0.59 : 1.1),
        };
  return {
    lean: 0,
    look: (Math.sign(side) * Math.PI) / 2,
    legs: [leg, leg],
    arms: [hand(-1), hand(1)],
  };
}

export function ridingRig(
  side: number,
  style: Ride = 'side',
  endSign = Math.sign(side),
): RigAngles {
  if (isBaggageRide(style)) return baggageRide(side, style);
  if (style === 'stair' || style === 'coach-ladder')
    return stairRide(side, style);
  if (style === 'ladder-wide' || style.endsWith('ladder'))
    return ladderRide(side, style);
  if (style === 'free' || style === 'tender')
    return {
      lean: 0,
      stance: 0.082,
      [style === 'tender' ? 'look' : 'yaw']: (Math.sign(side) * Math.PI) / 2,
      legs: [limb(0.06, 0.12), limb(0.06, 0.12)],
      arms: [limb(0.06, 0.2), limb(-0.06, 0.24)],
    };
  if (style === 'front' || style === 'deck')
    return frontRide(side, style === 'deck', endSign);
  return {
    lean: -0.09,
    look: (Math.sign(side) * Math.PI) / 2,
    legs: [limb(0.06, 0.12), limb(0.06, 0.12)],
    arms: [limb(-1.35, 2.26), limb(0.03, 0.18)],
  };
}

function stairRide(side: number, style: 'stair' | 'coach-ladder'): RigAngles {
  const coach = style === 'coach-ladder';
  const raised = coach ? limb(1.28, 1.58) : limb(1.075, 1.605);
  const grip = coach ? limb(0.505, 1.018) : limb(0.81, 1.42);
  return {
    lean: 0.08,
    look: (Math.sign(side) * Math.PI) / 2,
    legs: [raised, limb(0.04, 0.08)],
    arms: [limb(0.02, 0.23), grip],
  };
}
