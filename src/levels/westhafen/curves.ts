import { trace, type Pose, type Step } from '../track-curves';
export {
  trace,
  arcOffset,
  type Pose,
  type Step,
  type Trace,
} from '../track-curves';
import type { Cubic, Point } from '../../shared/types';

export const TURNOUT_RADIUS = 190;
export const TURNOUT_ANGLE = Math.atan(1 / 9);

const ARC_RISE = TURNOUT_RADIUS * (1 - Math.cos(TURNOUT_ANGLE));
const ARC_RUN = TURNOUT_RADIUS * Math.sin(TURNOUT_ANGLE);

export function sCurveLength(offset: number) {
  const slope = (Math.abs(offset) - 2 * ARC_RISE) / Math.sin(TURNOUT_ANGLE);
  return 2 * ARC_RUN + slope * Math.cos(TURNOUT_ANGLE);
}

export function bend(
  start: Pose,
  offset: number,
  angle = TURNOUT_ANGLE,
  radius = TURNOUT_RADIUS,
): Step[] {
  const east = Math.cos(start.heading) > 0;
  const turn = (east ? 1 : -1) * Math.sign(offset) * angle;
  const rise = 2 * radius * (1 - Math.cos(angle));
  const slope = (Math.abs(offset) - rise) / Math.sin(angle);
  return [
    ['arc', turn, radius],
    ['line', slope],
    ['arc', -turn, radius],
  ];
}

export function sCurve(start: Point, east: boolean, offset: number): Cubic[] {
  const pose = { point: start, heading: east ? 0 : Math.PI };
  return trace(pose, bend(pose, offset)).segments;
}

export function curveEnd(segments: Cubic[]): Point {
  return segments.at(-1)![3];
}
