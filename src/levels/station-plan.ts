import type { Network, Point } from '../shared/types';
import { levelNetwork, type EdgePlan } from '../simulation/network-kit';
import { line, parallelOffset } from '../simulation/geometry';
import { bufferStop } from '../simulation/track-markers';
import { at, signal } from './signal-kit';
import {
  interlockings,
  switches,
  type BoxSpec,
  type SwitchSpec,
} from './interlocking-kit';
import {
  NEIGHBOURS,
  type Connection,
  type StationLinks,
} from './network/rail-network';

type Link = [
  edge: string,
  neighbour: Connection['neighbour'],
  home: string,
  dir: 1 | -1,
  meters: number,
  sections: number,
  services?: Connection['services'],
];
function connection(
  box: string,
  [edge, neighbour, homeSignal, direction, meters, sections, services]: Link,
): Connection {
  return {
    edge,
    neighbour,
    direction,
    side: direction === 1 ? 'east' : 'west',
    segment: { meters, sections },
    ...(services ? { services } : {}),
    line: {
      id: edge,
      get name() {
        return 'Strecke ' + NEIGHBOURS[neighbour].name;
      },
      edges: [edge],
      homeSignal,
      interlockingId: box,
    },
  };
}
export function stationLinks(box: string, rows: Link[]): StationLinks {
  return { connections: rows.map((row) => connection(box, row)) };
}
type Track = [
  id: string,
  name: string,
  from: string,
  to: string,
  offset?: [start: number, length: number, offset?: number],
  shuntOnly?: boolean,
];
type Plan = {
  nodes: Record<string, [number, number]>;
  tracks: Track[];
  boxes: BoxSpec[];
  shuntExits?: [
    id: string,
    edge: string,
    distance: number,
    direction: 1 | -1,
    box: string,
    limitEdge: string,
    limitDistance: number,
  ][];
  switches: SwitchSpec[];
  signals: [string, string, number, 1 | -1, string][];
  buffers: [string, string][];
  stops: [string, number | null, number | null, string?][];
};
function edgePlan(
  nodes: Record<string, Point>,
  [id, name, from, to, bend, shuntOnly]: Track,
): EdgePlan {
  const a = nodes[from],
    b = nodes[to];
  if (!a || !b) throw Error('Fehlender Gleisknoten für ' + id);
  const segments = [];
  if (!bend) segments.push(line(a, b));
  else {
    const [start, length, offset] = bend;
    const p = { x: a.x + start, y: a.y },
      q = { x: p.x + length, y: offset === undefined ? b.y : a.y + offset };
    if (start) segments.push(line(a, p));
    segments.push(...parallelOffset(p, 0, length, q.y - a.y));
    const end = offset === undefined ? b : { x: b.x - length, y: q.y };
    if (end.x < q.x) throw Error('Zu kurzer Gleisabschnitt ' + id);
    if (q.x !== end.x) segments.push(line(q, end));
    if (offset !== undefined)
      segments.push(...parallelOffset(end, 0, length, b.y - end.y));
  }
  return { id, name, from, to, segments, ...(shuntOnly ? { shuntOnly } : {}) };
}
function markers(n: Network, links: StationLinks, plan: Plan) {
  n.stopMarkers = plan.buffers.map(([id, name]) => bufferStop(n, id, name));
  for (const { edge, line, direction } of links.connections) {
    const distance = direction === 1 ? n.edges[edge].geometry.length - 10 : 10;
    n.stopMarkers.push({
      id: 'exit-' + edge,
      name: line.name,
      kind: 'stop',
      board: false,
      platform: false,
      position: at(edge, distance, direction),
    });
  }
  for (const [edge, east, west, id] of plan.stops)
    for (const dir of [1, -1] as const) {
      const distance = dir === 1 ? east : west;
      if (distance !== null)
        n.stopMarkers.push({
          id: id ?? 'H-' + edge + dir,
          name: 'Halt ' + edge,
          kind: 'stop',
          board: true,
          platform: true,
          position: at(edge, distance, dir),
        });
    }
}
function shuntExits(n: Network, plan: Plan) {
  for (const [
    id,
    edge,
    distance,
    dir,
    box,
    limitEdge,
    limitDistance,
  ] of plan.shuntExits ?? []) {
    const name = n.edges[edge].name + ' · Rangierausfahrt';
    n.signals.push(signal(id, name, 'ground', at(edge, distance, dir), box));
    n.stopMarkers.push({
      id: 'Ra-' + id,
      name: 'Rangierhalttafel · ' + n.edges[limitEdge].name,
      kind: 'shuntLimit',
      board: true,
      platform: false,
      interlockingId: box,
      position: at(limitEdge, limitDistance, dir),
    });
  }
}
function mainSignals(n: Network, links: StationLinks, plan: Plan) {
  return plan.signals.map(([id, edge, d, dir, box]) => {
    const home = links.connections.find((c) => c.line.homeSignal === id);
    const name = home
      ? 'Einfahrt aus ' + NEIGHBOURS[home.neighbour].name
      : n.edges[edge].name + ' · Ausfahrt ' + (dir === 1 ? 'Ost' : 'West');
    return signal(id, name, 'semaphore', at(edge, d, dir), box);
  });
}
export function stationPlan(links: StationLinks, plan: Plan) {
  return {
    tracks() {
      const nodes = Object.fromEntries(
        Object.entries(plan.nodes).map(([id, [x, y]]) => [id, { x, y }]),
      );
      const n = levelNetwork(
        nodes,
        plan.tracks.map((t) => edgePlan(nodes, t)),
      );
      n.interlockings = interlockings(structuredClone(plan.boxes));
      n.switches = switches(plan.switches, n.interlockings);
      return n;
    },
    equipment(n: Network) {
      n.signals = mainSignals(n, links, plan);
      markers(n, links, plan);
      shuntExits(n, plan);
    },
  };
}
