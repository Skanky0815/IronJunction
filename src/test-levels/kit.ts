import { initialSwitchPositions } from '../shared/switch-labels';
import { assignFixtureWagons } from './loading-world';
import { createWorld } from '../simulation/world';
import { circularArc, line } from '../simulation/geometry';
import { levelNetwork } from '../simulation/level-kit';
export * from '../simulation/level-kit';
import type {
  Consist,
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

export function levelState(
  network: Network,
  vehicles: Vehicle[],
  consists: Consist[],
): GameState {
  const s = createWorld();
  assignFixtureWagons(s);
  s.network = network;
  s.switchDefaults = initialSwitchPositions(network);
  s.vehicles = Object.fromEntries(vehicles.map((v) => [v.id, v]));
  s.consists = consists;
  s.transfers.parkedWagons = [];
  s.orders = s.orders.filter((o) => o.vehicleId in s.vehicles);
  s.blockPosts = [];
  s.lineBlocks = [];
  s.interlockingMode = 'automatic';
  return s;
}

export const falkenriedFleet = () => createWorld().vehicles;

export const CURVE_RADIUS = 127;

export function curvedSiding(
  run: number,
  sweep: number,
  radius = CURVE_RADIUS,
): Network {
  const start: Point = { x: 0, y: 0 },
    bend: Point = { x: run, y: 0 };
  const centre = { x: run, y: -radius };
  const arc = circularArc(centre, radius, Math.PI / 2, -sweep);
  const exit = arc[arc.length - 1][3];
  const end: Point = {
    x: exit.x + run * Math.cos(-sweep),
    y: exit.y + run * Math.sin(-sweep),
  };
  return levelNetwork({ start, end }, [
    {
      id: 'bogen',
      name: 'Testgleis · Bogen',
      from: 'start',
      to: 'end',
      speed: 25,
      shuntOnly: true,
      segments: [line(start, bend), ...arc, line(exit, end)],
    },
  ]);
}
