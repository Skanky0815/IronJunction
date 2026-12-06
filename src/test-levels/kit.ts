import { createWorld } from '../simulation/world';
import { composite, line } from '../simulation/geometry';
import { emptyNetwork } from '../simulation/world-network';
import { buildTurnouts } from '../simulation/trackwork';
import type {
  Consist,
  Cubic,
  GameState,
  Network,
  Point,
  Vehicle,
} from '../shared/types';

export type SceneTitle = { name: string; kind: string };

export type TestLevel = {
  id: string;
  title: SceneTitle;
  build: () => GameState;
};

export type EdgePlan = {
  id: string;
  name: string;
  from: string;
  to: string;
  segments: Cubic[];
  speed?: number;
  shuntOnly?: boolean;
};

export function levelNetwork(nodes: Record<string, Point>, edges: EdgePlan[]) {
  const network = emptyNetwork();
  for (const [id, point] of Object.entries(nodes))
    network.nodes[id] = { id, point };
  for (const e of edges)
    network.edges[e.id] = {
      id: e.id,
      name: e.name,
      from: e.from,
      to: e.to,
      speedLimit: (e.speed ?? 40) / 3.6,
      ...(e.shuntOnly ? { shuntOnly: true as const } : {}),
      geometry: composite(e.segments),
    };
  return network;
}

export function straight(a: Point, b: Point): Cubic[] {
  return [line(a, b)];
}

export function withTurnouts(network: Network) {
  network.turnouts = buildTurnouts(network);
  return network;
}

export function parked(
  id: string,
  vehicleIds: string[],
  edgeId: string,
  head: number,
  status: string,
): Consist {
  return {
    movementMode: 'shunt',
    id,
    vehicleIds,
    path: [{ edgeId, direction: 1 }],
    head,
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status,
  };
}

export function levelState(
  network: Network,
  vehicles: Vehicle[],
  consists: Consist[],
): GameState {
  const s = createWorld();
  s.network = network;
  s.vehicles = Object.fromEntries(vehicles.map((v) => [v.id, v]));
  s.consists = consists;
  s.orders = s.orders.filter((o) => o.vehicleId in s.vehicles);
  s.blockPosts = [];
  s.lineBlocks = [];
  s.interlockingMode = 'automatic';
  s.paused = true;
  return s;
}

export const falkenriedFleet = () => createWorld().vehicles;
