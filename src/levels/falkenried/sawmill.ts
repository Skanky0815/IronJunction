import { sawZone } from './loading';
import type { Cubic, Network, Point, TrackEdge } from '../../shared/types';
import { circularArc, composite, line } from '../../simulation/geometry';

const START = { x: 1250, y: 350 };
const RUN = 240;
const RISE = 170;
const RADIUS = (RUN * RUN + RISE * RISE) / (4 * RISE);
const THETA = 2 * Math.atan(RISE / RUN);
const LOADING_START = { x: START.x + RUN, y: START.y - RISE };

export const SAWMILL_TRACK = {
  endX: 1640,
  switchHeading: (-35 * Math.PI) / 180,
  logsLength: 190,
  zone: sawZone,
};

const point = (center: Point, angle: number) => ({
  x: center.x + RADIUS * Math.cos(angle),
  y: center.y + RADIUS * Math.sin(angle),
});

function arcs() {
  const first = { x: START.x, y: START.y - RADIUS },
    second = { x: LOADING_START.x, y: LOADING_START.y + RADIUS },
    split = SAWMILL_TRACK.switchHeading - Math.PI / 2;
  return {
    lead: [
      ...circularArc(first, RADIUS, Math.PI / 2, -THETA),
      ...circularArc(
        second,
        RADIUS,
        -THETA - Math.PI / 2,
        split + THETA + Math.PI / 2,
      ),
    ],
    loading: [
      ...circularArc(second, RADIUS, split, -Math.PI / 2 - split),
      line(LOADING_START, { x: SAWMILL_TRACK.endX, y: LOADING_START.y }),
    ],
    junction: point(second, split),
  };
}

function edge(
  id: string,
  name: string,
  from: string,
  to: string,
  segments: Cubic[],
): TrackEdge {
  return {
    id,
    name,
    from,
    to,
    speedLimit: 25 / 3.6,
    geometry: composite(segments),
  };
}

export function addSawmillTracks(n: Network) {
  const { lead, loading, junction } = arcs(),
    heading = SAWMILL_TRACK.switchHeading,
    end = { x: SAWMILL_TRACK.endX, y: LOADING_START.y },
    logsEnd = {
      x: junction.x + SAWMILL_TRACK.logsLength * Math.cos(heading),
      y: junction.y + SAWMILL_TRACK.logsLength * Math.sin(heading),
    };
  for (const [id, p] of [
    ['sawJunction', junction],
    ['saw', end],
    ['sawLogs', logsEnd],
  ] as const)
    n.nodes[id] = { id, point: p };
  for (const [id, name, from, to, segments] of [
    ['sawLead', 'Anschluss · Sägewerk', 'e', 'sawJunction', lead],
    ['saw', 'Sägewerk · Schnittholzgleis', 'sawJunction', 'saw', loading],
    [
      'sawLogs',
      'Sägewerk · Rundholzgleis',
      'sawJunction',
      'sawLogs',
      [line(junction, logsEnd)],
    ],
  ] as const)
    n.edges[id] = edge(id, name, from, to, [...segments]);
}
