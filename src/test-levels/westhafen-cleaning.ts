import { line } from '../simulation/geometry';
import { DWW_STAGGER } from '../simulation/world-depot';
import type { EdgePlan } from '../simulation/level-kit';
import {
  trace,
  TURNOUT_ANGLE as angle,
  TURNOUT_RADIUS as radius,
} from './westhafen-curves';
import type { Pose, Step } from './westhafen-curves';
import type { LadderSwitch } from './westhafen-ladder';
import { X, Y } from './westhafen-layout';
import { SLIP_NODES } from './westhafen-slip';

const lead = trace({ point: SLIP_NODES.ekRE, heading: 0 }, [
  ['line', 9],
  ['arc', angle, radius],
  ['line', 6],
]);
const mid = trace(lead.end, [['line', DWW_STAGGER]]);
const north = trace(mid.end, [['arc', -angle, radius]]);
const south = trace(lead.end, [['arc', angle, radius]]);
const level = north.end.point.y;
const buffer = (offset: number) => ({ x: 592, y: level + offset });

export const CLEANING_NODES = {
  cleaningFork: { x: X.p3Bend, y: Y.p3 },
  wr1: lead.end.point,
  wr2: mid.end.point,
  r1e: buffer(0),
  r2e: buffer(6),
  r3e: buffer(12),
};
export const CLEANING_SWITCHES: LadderSwitch[] = [
  ['cleaningFork', 'p3neck', 'p3clean', 'p3o'],
  ['wr1', 'rw', 'rd', 'r3'],
  ['wr2', 'rd', 'r2', 'r1'],
  ['ekRS', 'p4o', 'p4curve', 'ksR'],
  ['ekRE', 'rw', 'p3clean', 'ksR'],
];

function straighten(start: Pose, y: number) {
  const rise = radius * (1 - Math.cos(start.heading));
  const length = (y - start.point.y - rise) / Math.sin(start.heading);
  const steps: Step[] = [
    ['line', length],
    ['arc', -start.heading, radius],
  ];
  return trace(start, steps);
}
function siding(
  id: 'r1' | 'r2' | 'r3',
  name: string,
  from: string,
  path: typeof north,
): EdgePlan {
  const to = `${id}e` as const;
  return {
    id,
    name,
    from,
    to,
    shuntOnly: true,
    speed: 15,
    segments: [...path.segments, line(path.end.point, CLEANING_NODES[to])],
  };
}

export function cleaningEdges(): EdgePlan[] {
  const middle = straighten(mid.end, CLEANING_NODES.r2e.y);
  const last = straighten(south.end, CLEANING_NODES.r3e.y);
  const outer = { ...last, segments: [...south.segments, ...last.segments] };
  return [
    {
      id: 'rw',
      name: 'Zufahrt zur Wagenreinigung',
      from: 'ekRE',
      to: 'wr1',
      speed: 15,
      shuntOnly: true,
      segments: lead.segments,
    },
    {
      id: 'rd',
      name: 'Wagenreinigung · Dreiwegeweiche',
      from: 'wr1',
      to: 'wr2',
      speed: 15,
      shuntOnly: true,
      segments: mid.segments,
    },
    siding('r1', 'R1 · Wagenreinigung Nord', 'wr2', north),
    siding('r2', 'R2 · Wagenreinigung Mitte', 'wr2', middle),
    siding('r3', 'R3 · Wagenreinigung Süd', 'wr1', outer),
  ];
}
