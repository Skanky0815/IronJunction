import { line } from '../simulation/geometry';
import { TURNOUT_ANGLE, TURNOUT_RADIUS, bend, trace } from './westhafen-curves';
import { X, Y } from './westhafen-layout';
import type { Step } from './westhafen-curves';
import type { Point } from '../shared/types';

const TANGENT = TURNOUT_RADIUS * Math.tan(TURNOUT_ANGLE / 2);
const RISE = TURNOUT_RADIUS * (1 - Math.cos(TURNOUT_ANGLE));

function exitSlip(point: Point, target: number, crossY: number) {
  const start = { point, heading: 0 };
  const [lead, slope, tail] = bend(start, target - point.y) as [
    Step,
    ['line', number],
    Step,
  ];
  const diagonal =
    (point.y - crossY - RISE) / Math.sin(TURNOUT_ANGLE) - TANGENT;
  const approach = trace(start, [lead, ['line', diagonal]]);
  const onward = trace(approach.end, [['line', slope[1] - diagonal], tail]);
  const center = approach.end.point.x + TANGENT * Math.cos(TURNOUT_ANGLE);
  const toe = { x: center + TANGENT, y: crossY };
  const arc = trace({ point: toe, heading: Math.PI }, [
    ['arc', -TURNOUT_ANGLE, TURNOUT_RADIUS],
  ]);
  return {
    approach: approach.segments,
    onward: onward.segments,
    end: onward.end.point,
    diagonalToe: approach.end.point,
    toe,
    arc,
  };
}

const p3Start = { point: { x: X.p3Bend, y: Y.p3 }, heading: 0 };
export const P3_EXIT = trace(p3Start, bend(p3Start, Y.p1 - Y.p3));
const p4Start = { x: X.p4Bend, y: Y.p4 };
const p4 = exitSlip(p4Start, Y.p2, Y.p3);
export const P4_EXIT = {
  ...p4,
  approach: [line({ x: X.ep4, y: Y.p4 }, p4Start), ...p4.approach],
};
export const SLIP_NODES = {
  ekRE: p4.toe,
  ekRS: p4.diagonalToe,
};
