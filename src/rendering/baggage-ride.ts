import type { BaggageRide } from '../shared/baggage-steps';
import type { RigAngles } from './personnel-rig';

const grips: Record<BaggageRide, [number, number, number, number]> = {
  'pw4-entry': [-1, -0.15, 2.1, -0.04],
  'pw3-front': [-1, -0.46, 2.08, -0.68],
  'pw3-rear': [1, 0.6, 1.05, 0.68],
  'pw-entry': [-1, -0.34, 2.17, -0.52],
  'pwpost-cab': [1, 0.38, 1.12, 0.55],
};
export function isBaggageRide(style: string): style is BaggageRide {
  return Object.hasOwn(grips, style);
}
export function baggageRide(side: number, style: BaggageRide): RigAngles {
  const [arm, swing, bend, wristTurn] = grips[style];
  const grip = { swing, bend, wristTurn },
    free = { swing: 0.05, bend: 0.16 };
  const leg = { swing: 0.16, bend: 0.16 };
  return {
    lean: 0,
    look: (Math.sign(side) * Math.PI) / 2,
    legs: [leg, leg],
    arms: arm < 0 ? [grip, free] : [free, grip],
  };
}
