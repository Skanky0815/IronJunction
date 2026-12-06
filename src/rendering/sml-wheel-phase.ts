import { wheelStep } from './wheel-motion';
export const SML_WHEEL_RADIUS = 0.5;
export const SML_AXLES = [-3.25, 3.25];

export function smlWheelPhase(phase: number, distance: number, facing: number) {
  return wheelStep(phase, distance, facing, SML_WHEEL_RADIUS);
}

export function rotateSmlSpokes(
  base: Float32Array,
  target: Float32Array,
  phase: number,
) {
  const c = Math.cos(phase),
    s = Math.sin(phase);
  for (let i = 0; i < base.length; i += 3) {
    const axle = base[i] < 0 ? SML_AXLES[0] : SML_AXLES[1];
    const x = base[i] - axle,
      z = base[i + 2] - SML_WHEEL_RADIUS;
    target[i] = axle + x * c - z * s;
    target[i + 1] = base[i + 1];
    target[i + 2] = SML_WHEEL_RADIUS + x * s + z * c;
  }
}
