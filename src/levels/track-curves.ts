import { circularArc, line } from '../simulation/geometry';
import type { Cubic, Point } from '../shared/types';

export type Pose = { point: Point; heading: number };
export type Step = ['arc', turn: number, radius: number] | ['line', number];
export type Trace = { segments: Cubic[]; end: Pose };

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

export function symmetricTurnout(start: Pose) {
  const angle = Math.atan(1 / 12) / 2;
  const branch = (side: -1 | 1) =>
    trace(start, [
      ['arc', side * angle, 600],
      ['line', 36],
    ]);
  return { left: branch(-1), right: branch(1) };
}
