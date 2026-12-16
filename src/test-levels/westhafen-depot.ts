import { line } from '../simulation/geometry';
import { trace } from './westhafen-curves';
import { X, Y } from './westhafen-layout';
import { DEPOT_FORK, DEPOT_FORK_ANGLE } from './westhafen-harbour-tracks';
import type { EdgePlan } from './kit';
import type { Point } from '../shared/types';

export const DEPOT_RADIUS = 140;
const SPEED = 15;

export function depotTracks() {
  const turn = DEPOT_RADIUS * (1 - Math.cos(DEPOT_FORK_ANGLE)),
    straight = (Y.bw - DEPOT_FORK.point.y - turn) / Math.sin(DEPOT_FORK_ANGLE);
  const lead = trace(DEPOT_FORK, [
    ['line', straight],
    ['arc', DEPOT_FORK_ANGLE, DEPOT_RADIUS],
  ]);
  const bws = lead.end.point,
    end = { x: bws.x - X.depotLength, y: Y.bw };
  const nodes: Record<string, Point> = { bws, bwe: end };
  const edges: EdgePlan[] = [
    {
      id: 'bwz',
      name: 'Bw Hafenlok · Zufahrt',
      from: 'bwg',
      to: 'bws',
      speed: SPEED,
      segments: lead.segments,
    },
    {
      id: 'shed',
      name: 'Bw Hafenlok · Schuppengleis',
      from: 'bws',
      to: 'bwe',
      speed: SPEED,
      segments: [line(bws, end)],
    },
  ];
  return { nodes, edges };
}

export const DEPOT_TIGHT_EDGES = ['bwz'];
