import { groundSignalAngle } from './ground-signal-motion';
import { LANTERN_DURATION } from './switch-lantern-model';
import type { LanternSide } from './switch-lantern-symbols';

export function lanternMotion(side: LanternSide, branch: boolean) {
  const target = branch ? (side * Math.PI) / 2 : 0;
  return { angle: target, target, from: target, elapsed: LANTERN_DURATION };
}
export function advanceLantern(
  m: ReturnType<typeof lanternMotion>,
  side: LanternSide,
  branch: boolean,
  dt: number,
  snap = false,
) {
  const target = branch ? (side * Math.PI) / 2 : 0;
  if (target !== m.target) {
    m.from = m.angle;
    m.target = target;
    m.elapsed = 0;
  }
  m.elapsed = snap
    ? LANTERN_DURATION
    : Math.min(LANTERN_DURATION, m.elapsed + Math.max(0, Math.min(0.1, dt)));
  m.angle = groundSignalAngle(m.from, target, m.elapsed);
  return m;
}
