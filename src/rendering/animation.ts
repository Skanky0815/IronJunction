// Presentation-only actuator motion, driven by authoritative signal aspects.
export function advanceAngle(current: number, target: number, dt: number) {
  const step = (Math.PI / 2 / 0.65) * Math.max(0, Math.min(dt, 0.1));
  return current + Math.max(-step, Math.min(step, target - current));
}
