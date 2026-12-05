import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import { isExpressVehicle } from './express-coach-vehicle';
import type { ExpressGangways } from './express-coach-gangway';
import { connectedExpressGangways } from './express-coach-gangway';
export const expressTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, 6.5);
export function expressTrackGangways(s: GameState, v: Vehicle) {
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  const index = c.vehicleIds.indexOf(v.id);
  const result: ExpressGangways = {};
  for (const other of [index - 1, index + 1]) {
    const neighbour = s.vehicles[c.vehicleIds[other]];
    if (!neighbour || !isExpressVehicle(neighbour)) continue;
    const pair = other < index ? [neighbour, v] : [v, neighbour];
    const poses = pair.map((car) => ({
      ...expressTrackPose(s, car),
      facing: car.facing,
      length: car.length,
    }));
    Object.assign(
      result,
      connectedExpressGangways(poses, Infinity)[other < index ? 1 : 0],
    );
  }
  return result;
}
