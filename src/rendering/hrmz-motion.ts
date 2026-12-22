import type { Container } from './scene';
import { point, transform } from './modular/assembly';
import { hrmzPairPoses } from './hrmz-pair';
import type { hrmzMovingWagon } from './hrmz-moving-wagon';
export type HrmzMotion = { wheelAngle: number; bolster: number; bend: number };
type Moving = {
  angle: number;
  pair: boolean;
  length?: number;
  cab: boolean;
  wagons: ReturnType<typeof hrmzMovingWagon>[];
};
const motions = new WeakMap<Container, Moving>();
export function registerHrmzMotion(root: Container, moving: Moving) {
  motions.set(root, moving);
}
export function updateHrmzMotion(root: Container, motion: HrmzMotion) {
  const m = motions.get(root);
  if (!m) return false;
  const poses = m.pair
    ? hrmzPairPoses(motion.bend, m.cab, m.length)
    : [{ x: 0, y: 0, angle: 0 }];
  return poses
    .map((p, i) => {
      const origin = transform(point(p.x, p.y), point(), m.angle),
        yaw = m.angle + p.angle;
      return m.wagons[i].update(
        { ...p, x: origin.x, y: origin.y, angle: yaw },
        motion.wheelAngle * (m.pair && m.cab && i === 0 ? -1 : 1),
        m.pair ? -p.angle : motion.bolster,
      );
    })
    .some(Boolean);
}

export function updateHrmzTrackPair(
  root: Container,
  poses: { x: number; y: number; angle: number }[],
  axis: number | undefined,
  phases: number[],
) {
  const m = motions.get(root);
  if (!m) return false;
  return poses
    .map((p, i) =>
      m.wagons[i].update(p, phases[i], axis === undefined ? 0 : axis - p.angle),
    )
    .some(Boolean);
}
