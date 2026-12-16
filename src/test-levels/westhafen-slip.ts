import { line } from '../simulation/geometry';
import { TURNOUT_ANGLE, TURNOUT_RADIUS, bend, trace } from './westhafen-curves';
import { X, Y } from './westhafen-layout';
import type { Step } from './westhafen-curves';
import type { Point } from '../shared/types';

const TANGENT = TURNOUT_RADIUS * Math.tan(TURNOUT_ANGLE / 2);
const RISE = TURNOUT_RADIUS * (1 - Math.cos(TURNOUT_ANGLE));

const start = { point: { x: X.p3Bend, y: Y.p3 }, heading: 0 };
const [lead, slope, tail] = bend(start, Y.p1 - Y.p3) as [
  Step,
  ['line', number],
  Step,
];
const toCrossing = (Y.p3 - Y.p2 - RISE) / Math.sin(TURNOUT_ANGLE);
const approach = trace(start, [lead, ['line', toCrossing - TANGENT]]);
const onward = trace(approach.end, [
  ['line', slope[1] - toCrossing + TANGENT],
  tail,
]);
const crossingX = approach.end.point.x + TANGENT * Math.cos(TURNOUT_ANGLE);
const slipStart: Point = { x: crossingX + TANGENT, y: Y.p2 };
const slipArc = trace({ point: slipStart, heading: Math.PI }, [
  ['arc', -TURNOUT_ANGLE, TURNOUT_RADIUS],
]);

export const SLIP_NODES: Record<string, Point> = {
  ekE: slipStart,
  ekS: approach.end.point,
};

export const P3_EXIT = {
  approach: [line({ x: X.ep3, y: Y.p3 }, start.point), ...approach.segments],
  onward: onward.segments,
  end: onward.end.point,
};

export const SLIP_SEGMENTS = slipArc.segments;
export const SLIP_END = slipArc.end.point;
