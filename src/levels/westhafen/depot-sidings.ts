import type { Cubic, Point } from '../../shared/types';
import type { EdgePlan } from '../../simulation/network-kit';
import { DWW_STAGGER } from '../../simulation/trackwork-primitives';
import { line } from '../../simulation/geometry';
import { symmetricTurnout, type Trace } from '../track-curves';
import type { LadderSwitch } from './ladder';
import {
  bend,
  trace,
  sCurveLength,
  TURNOUT_ANGLE,
  TURNOUT_RADIUS,
} from './curves';

type Yard = { nodes: Record<string, Point>; edges: EdgePlan[] };
const COAL_OFFSET = 12;
const HEADING = Math.PI - 0.31;
const WIDTH = 5;
const RUN = 182;
const STUB = 40;

export const SIDING_SWITCHES: LadderSwitch[] = [
  ['bwFork', 'bwKohle', 'bwAb', 'coal'],
  ['bwO1', 'bwAb', 'bwOm', 'bwA1'],
  ['bwO2', 'bwOm', 'bwU2', 'bwA2'],
  ['bwW2', 'bwWm', 'bwU2', 'bwA2'],
  ['bwW1', 'bwStutzen', 'bwWm', 'bwA1'],
];

function track(
  y: Yard,
  id: string,
  label: string,
  from: string,
  to: string,
  segments?: Cubic[],
) {
  y.edges.push({
    id,
    name: 'Bw · ' + label,
    from,
    to,
    speed: 15,
    shuntOnly: true,
    segments: segments ?? [line(y.nodes[from], y.nodes[to])],
  });
}

function approach(y: Yard) {
  const start = { point: y.nodes.bws, heading: Math.PI };
  const lead = trace(start, [
    ['arc', -TURNOUT_ANGLE, TURNOUT_RADIUS],
    ['line', 21.5],
  ]);
  y.nodes.bwFork = lead.end.point;
  track(
    y,
    'bwKohle',
    'Zufahrt Kohle und Abstellung',
    'bws',
    'bwFork',
    lead.segments,
  );
  return lead.end;
}

function coalDelivery(y: Yard, right: Trace) {
  const end = { x: y.nodes.bwe.x + 12, y: y.nodes.bwe.y + COAL_OFFSET };
  const turn = Math.PI - right.end.heading;
  const rise = TURNOUT_RADIUS * (1 - Math.cos(turn));
  const run = (end.y - right.end.point.y - rise) / Math.sin(turn);
  const alignment = trace(right.end, [
    ['line', run],
    ['arc', turn, TURNOUT_RADIUS],
  ]);
  y.nodes.coalEnd = end;
  track(y, 'coal', 'Kohleanlieferung', 'bwFork', 'coalEnd', [
    ...right.segments,
    ...alignment.segments,
    line(alignment.end.point, end),
  ]);
}

function necks(y: Yard, left: Trace) {
  const lead = trace(left.end, [
    ['arc', HEADING - left.end.heading, TURNOUT_RADIUS],
    ['line', 24],
  ]);
  const along = (meters: number) =>
    trace(lead.end, [['line', meters]]).end.point;
  y.nodes.bwO1 = lead.end.point;
  y.nodes.bwO2 = along(DWW_STAGGER);
  y.nodes.bwW2 = along(DWW_STAGGER + RUN);
  y.nodes.bwW1 = along(2 * DWW_STAGGER + RUN);
  y.nodes.bwEnd = along(2 * DWW_STAGGER + RUN + STUB);
  track(y, 'bwAb', 'Zufahrt Abstellung', 'bwFork', 'bwO1', [
    ...left.segments,
    ...lead.segments,
  ]);
  track(y, 'bwOm', 'Abstellung Ostkopf', 'bwO1', 'bwO2');
  track(y, 'bwWm', 'Abstellung Westkopf', 'bwW2', 'bwW1');
  track(y, 'bwStutzen', 'Ausziehgleis', 'bwW1', 'bwEnd');
}

function siding(
  y: Yard,
  id: string,
  label: string,
  from: string,
  to: string,
  offset: number,
  length: number,
) {
  const start = { point: y.nodes[from], heading: HEADING };
  const first = trace(start, bend(start, offset));
  const last = trace(first.end, [
    ['line', length - 2 * sCurveLength(offset)],
    ...bend(first.end, -offset),
  ]);
  track(y, id, label, from, to, [...first.segments, ...last.segments]);
}

export function depotSidings(y: Yard) {
  const { left, right } = symmetricTurnout(approach(y));
  coalDelivery(y, right);
  necks(y, left);
  siding(
    y,
    'bwA1',
    'A1 · Begleitwagen',
    'bwO1',
    'bwW1',
    -WIDTH,
    RUN + 2 * DWW_STAGGER,
  );
  track(y, 'bwU2', 'U2 · Umfahrgleis', 'bwO2', 'bwW2');
  siding(y, 'bwA2', 'A2 · Abstellung', 'bwO2', 'bwW2', WIDTH, RUN);
}
