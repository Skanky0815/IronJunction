import { isPrussianPlatform } from '../shared/prussian-three-axle';
import { localConnections } from './local-gangway';
import { isThreeAxle } from '../shared/three-axle-coaches';
import { expressPivot } from './express-coach-layout';
import { pw4Pivot, isPw4Vehicle, pw4VehicleVariant } from './pw4-vehicle';

import type { GameState, Vehicle } from '../shared/types';
import { bogieTrackPose } from './cc-track-pose';
import {
  isExpressVehicle,
  expressVehicleVariant,
} from './express-coach-vehicle';
import type { ExpressGangways } from './express-coach-gangway';
import { connectedExpressGangways } from './express-coach-gangway';
export const expressTrackPose = (s: GameState, v: Vehicle) =>
  bogieTrackPose(s, v, expressPivot(expressVehicleVariant(v)!));
export function expressTrackGangways(
  s: GameState,
  v: Vehicle,
): ExpressGangways {
  const key = expressVehicleVariant(v);
  if (key === 'mffed3i' || isPrussianPlatform(key ?? ''))
    return localConnections(s).get(v.id) ?? {};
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
    (isExpressVehicle(v) && !isThreeAxle(expressVehicleVariant(v)!)) ||
    (isPw4Vehicle(v) && pw4VehicleVariant(v) !== 'plain')
  );
}
export function gangwayTrackPose(s: GameState, v: Vehicle) {
  return isPw4Vehicle(v)
    ? bogieTrackPose(s, v, pw4Pivot(v))
    : expressTrackPose(s, v);
}
