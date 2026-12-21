import {
  harbourTable as base,
  ANGLE,
  type TablePlan,
  type CleaningPlan,
} from '../depot';
import { DWW_STAGGER } from '../../simulation/trackwork-primitives';
import { radial } from '../../simulation/table-geometry';
import { line } from '../../simulation/geometry';
import { trace, bend, TURNOUT_ANGLE, TURNOUT_RADIUS } from './curves';
import { X, Y } from './layout';
import { DEPOT_FORK, DEPOT_FORK_ANGLE } from './harbour-tracks';
import type { EdgePlan } from '../../simulation/network-kit';
import type { Point, Cubic } from '../../shared/types';
import { addRoundhouse } from '../../simulation/roundhouse-tracks';

const bypassAngle = -ANGLE;
export const harbourTable: TablePlan = {
  ...base,
  bays: [
    ...base.bays.map((b) =>
      b.angle === bypassAngle
        ? { ...b, entryNode: 'bwDirect', entryLabel: 'Umfahrung' }
        : b,
    ),
    {
      stall: 6,
      track: 'stall6',
      node: 'bay6',
      angle: -3 * ANGLE,
      outdoor: true,
      name: 'Gleis 6 · Reinigung',
      length: 56,
      markedLength: 28,
      serviceLength: 56,
      stopFromEnd: 2,
    },
  ],
};
export const cleaning: CleaningPlan[] = [
  {
    kind: 'deslag',
    track: 'stall6',
    offset: 32,
    label: 'Schlackegrube · Gleis 6',
  },
  {
    kind: 'smokebox',
    track: 'stall6',
    offset: 0,
    length: 28,
    stop: 'H-Bw6',
    label: 'Rauchkammer · Gleis 6',
  },
];
export const DEPOT_RADIUS = 140;
type Yard = { nodes: Record<string, Point>; edges: EdgePlan[] };
function edge(
  y: Yard,
  id: string,
  name: string,
  from: string,
  to: string,
  segments?: Cubic[],
) {
  y.edges.push({
    id,
    name: 'Bw · ' + name,
    from,
    to,
    segments: segments ?? [line(y.nodes[from], y.nodes[to])],
    speed: 15,
    shuntOnly: true,
  });
}

function coal(y: Yard) {
  const start = { point: y.nodes.bws, heading: Math.PI };
  const approach = trace(start, bend(start, 12, TURNOUT_ANGLE, TURNOUT_RADIUS));
  y.nodes.coalEnd = { x: y.nodes.bwe.x + 12, y: approach.end.point.y };
  edge(y, 'coal', 'Kohleanlieferung', 'bws', 'coalEnd', [
    ...approach.segments,
    line(approach.end.point, y.nodes.coalEnd),
  ]);
}

function bypass(y: Yard) {
  const center = radial(y.nodes.bwe, 0, harbourTable.radius);
  const end = radial(center, bypassAngle, -harbourTable.radius);
  const start = { point: y.nodes.bwm, heading: Math.PI };
  const offset =
    end.y - start.point.y - TURNOUT_RADIUS * (1 - Math.cos(bypassAngle));
  const lead = trace(start, bend(start, offset, TURNOUT_ANGLE, TURNOUT_RADIUS));
  const turn = trace(lead.end, [
    ['line', lead.end.point.x - end.x + TURNOUT_RADIUS * Math.sin(bypassAngle)],
    ['arc', bypassAngle, TURNOUT_RADIUS],
  ]);
  y.nodes.bwDirect = end;
  edge(y, 'bwBypass', 'Umfahrung zur Drehscheibe', 'bwm', 'bwDirect', [
    ...lead.segments,
    ...turn.segments,
  ]);
}

export function depotTracks() {
  const turn = DEPOT_RADIUS * (1 - Math.cos(DEPOT_FORK_ANGLE));
  const straight =
    (Y.bw - DEPOT_FORK.point.y - turn) / Math.sin(DEPOT_FORK_ANGLE);
  const lead = trace(DEPOT_FORK, [
    ['line', straight],
    ['arc', DEPOT_FORK_ANGLE, DEPOT_RADIUS],
  ]);
  const bws = lead.end.point,
    bwe = { x: bws.x - X.depotLength, y: Y.bw };
  const yard: Yard = { nodes: { bws, bwe }, edges: [] };
  edge(yard, 'bwz', 'Zufahrt', 'bwg', 'bws', lead.segments);
  yard.nodes.bwm = { x: bws.x - DWW_STAGGER, y: Y.bw };
  edge(yard, 'bwMid', 'Dreiwegeweiche', 'bws', 'bwm');
  edge(yard, 'shed', 'Lokbehandlung', 'bwm', 'bwe');
  bypass(yard);
  coal(yard);
  addRoundhouse(yard, harbourTable);
  return yard;
}

export const DEPOT_TIGHT_EDGES = ['bwz'];
