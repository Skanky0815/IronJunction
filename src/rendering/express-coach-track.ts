import { isPw4Vehicle, pw4VehicleVariant } from './pw4-vehicle';
import { PW4 } from './pw4-spec';
import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import { isExpressVehicle } from './express-coach-vehicle';
import type { ExpressGangways } from './express-coach-gangway';
import { connectedExpressGangways } from './express-coach-gangway';
export const expressTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, 6.5);
export function expressTrackGangways(
  s: GameState,
  v: Vehicle,
): ExpressGangways {
  if (!hasGangway(v)) return {};
  const c = s.consists.find((c) => c.vehicleIds.includes(v.id))!;
  const index = c.vehicleIds.indexOf(v.id);
  const result: ExpressGangways = {};
  for (const other of [index - 1, index + 1]) {
    const neighbour = s.vehicles[c.vehicleIds[other]];
    if (!neighbour || !hasGangway(neighbour)) continue;
    const pair = other < index ? [neighbour, v] : [v, neighbour];
    const poses = pair.map((car) => ({
      ...gangwayTrackPose(s, car),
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

function hasGangway(v: Vehicle) {
  return (
    isExpressVehicle(v) ||
    (isPw4Vehicle(v) && pw4VehicleVariant(v) === 'gangway')
  );
}
function gangwayTrackPose(s: GameState, v: Vehicle) {
  return bogieTrackPose(s, v, isPw4Vehicle(v) ? PW4.bogie : 6.5);
}
