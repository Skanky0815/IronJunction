import { line } from '../simulation/geometry';
import { trace, bend } from './westhafen-curves';
import { X, Y } from './westhafen-layout';
import { DEPOT_FORK, DEPOT_FORK_ANGLE } from './westhafen-harbour-tracks';
import type { EdgePlan } from '../simulation/level-kit';
import type { Point, Cubic } from '../shared/types';
import { STALLS, ANGLE, RADIUS, radial } from '../simulation/turntable';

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
    speed: id === 'table' ? 5 : 15,
    shuntOnly: true,
  });
}

function bays(y: Yard) {
  const center = radial(y.nodes.bwe, 0, RADIUS);
  y.nodes.rotorA = { ...y.nodes.bwe };
  y.nodes.rotorB = radial(center, 0, RADIUS);
  for (const i of STALLS) {
    const a = (i - 3) * ANGLE;
    y.nodes['bay' + i] = radial(center, a, RADIUS);
    y.nodes['end' + i] = radial(center, a, 51);
    edge(y, 'stall' + i, 'Lokschuppen Stand ' + i, 'bay' + i, 'end' + i);
  }
  edge(y, 'table', 'Drehscheibe', 'bwe', 'bay3');
}

function coal(y: Yard) {
  const start = { point: y.nodes.bws, heading: Math.PI };
  const fork = trace(start, bend(start, 12, 0.17, DEPOT_RADIUS));
  const branch = trace(fork.end, bend(fork.end, 5, 0.145, DEPOT_RADIUS));
  const x = y.nodes.bwe.x + 12;
  y.nodes.bwc = fork.end.point;
  y.nodes.coalEnd = { x, y: Y.bw + 12 };
  y.nodes.coal2End = { x, y: Y.bw + 17 };
  edge(y, 'bwCoalLead', 'Zufahrt Kohle', 'bws', 'bwc', fork.segments);
  edge(y, 'coal', 'Kohleladegleis 1', 'bwc', 'coalEnd');
  edge(y, 'coal2', 'Kohleladegleis 2', 'bwc', 'coal2End', [
    ...branch.segments,
    line(branch.end.point, y.nodes.coal2End),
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
  edge(yard, 'shed', 'Lokbehandlung', 'bws', 'bwe');
  coal(yard);
  bays(yard);
  return yard;
}

export const DEPOT_TIGHT_EDGES = ['bwz', 'bwCoalLead', 'coal2'];
