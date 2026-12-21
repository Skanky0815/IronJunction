import { circularArc, line } from '../../simulation/geometry';
import type { Cubic, Point } from '../../shared/types';

export const TURNOUT_RADIUS = 190;
export const TURNOUT_ANGLE = Math.atan(1 / 9);

const ARC_RISE = TURNOUT_RADIUS * (1 - Math.cos(TURNOUT_ANGLE));
const ARC_RUN = TURNOUT_RADIUS * Math.sin(TURNOUT_ANGLE);

export type Pose = { point: Point; heading: number };
export type Step = ['arc', turn: number, radius: number] | ['line', number];
export type Trace = { segments: Cubic[]; end: Pose };

export function sCurveLength(offset: number) {
  const slope = (Math.abs(offset) - 2 * ARC_RISE) / Math.sin(TURNOUT_ANGLE);
  return 2 * ARC_RUN + slope * Math.cos(TURNOUT_ANGLE);
}

function arcFrom(pose: Pose, turn: number, radius: number): Trace {
  const phi = pose.heading - (Math.sign(turn) * Math.PI) / 2;
  const centre = {
    x: pose.point.x - radius * Math.cos(phi),
    y: pose.point.y - radius * Math.sin(phi),
  };
  const segments = circularArc(centre, radius, phi, turn);
  return {
    segments,
    end: { point: segments.at(-1)![3], heading: pose.heading + turn },
  };
}

function lineFrom(pose: Pose, length: number): Trace {
  const point = {
    x: pose.point.x + length * Math.cos(pose.heading),
    y: pose.point.y + length * Math.sin(pose.heading),
  };
  return { segments: [line(pose.point, point)], end: { ...pose, point } };
}

export function trace(start: Pose, steps: Step[]): Trace {
  let end = start;
  const segments: Cubic[] = [];
  for (const step of steps) {
    const part =
      step[0] === 'arc'
        ? arcFrom(end, step[1], step[2])
        : lineFrom(end, step[1]);
    segments.push(...part.segments);
    end = part.end;
  }
  return { segments, end };
}

export function arcOffset(turn: number, radius: number, heading = 0) {
  const { point } = arcFrom(
    { point: { x: 0, y: 0 }, heading },
    turn,
    radius,
  ).end;
  return point;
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
