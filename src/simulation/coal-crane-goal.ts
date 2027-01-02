import type { GameState, Vehicle } from '../shared/types';
import { nearestCoalAnchor } from '../shared/coal-service-anchors';
import { craneOptions, engineArrival } from './crane-approach';
import { servedEngine } from './locomotive-condition';
import {
  COAL_CRANE_REACH,
  coalCraneConnection,
  coalCraneSites,
} from './coal-sites';
import type { CoalCraneSite } from './coal-sites';
import type { Goal } from './engine-guards';

const TANGENCY_EPSILON_M2 = 1e-8;

function fillingOffset(v: Vehicle, site: CoalCraneSite, sign: number) {
  const pose = {
    ...site.track,
    angle: site.restAngle + (sign === -1 ? Math.PI : 0),
  };
  const anchor = nearestCoalAnchor(v.model, pose, site.ground);
  if (!anchor) return null;
  const dx = anchor.position.x - site.ground.x,
    dy = anchor.position.y - site.ground.y,
    perpendicular =
      -dx * Math.sin(site.restAngle) + dy * Math.cos(site.restAngle);
  const squared = COAL_CRANE_REACH ** 2 - perpendicular ** 2;
  if (squared < -TANGENCY_EPSILON_M2) return null;
  const reachAlong = squared < TANGENCY_EPSILON_M2 ? 0 : Math.sqrt(squared);
  return (
    (anchor.position.x - site.track.x) * Math.cos(site.restAngle) +
    (anchor.position.y - site.track.y) * Math.sin(site.restAngle) -
    reachAlong
  );
}

export function coalCraneGoal(
  s: GameState,
  vehicleId: string,
  craneId: string,
): Goal | null {
  const selected = s.vehicles[vehicleId],
    c = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  const site = coalCraneSites(s.network).find((site) => site.id === craneId);
  if (selected?.kind !== 'locomotive' || !c)
    throw Error('Lokomotive auswählen.');
  const v = servedEngine(s, c);
  if (!site) throw Error('Bekohlungskran auswählen.');
  if (!v) throw Error('Lok ohne Wagen zum Bekohlungskran fahren.');
  if (!nearestCoalAnchor(v.model, { x: 0, y: 0, angle: 0 }, site.ground))
    throw Error('Für diese Lok ist noch kein Kohlefüllpunkt hinterlegt.');
  if (coalCraneConnection(s, v.id, site)) return null;
  const options = coalOptions(s, v, site);
  const option = engineArrival(s, c, v, options);
  if (!option)
    throw Error('Bekohlungskran in dieser Gleisverbindung nicht erreichbar.');
  return option;
}

export function coalOptions(s: GameState, v: Vehicle, site: CoalCraneSite) {
  return craneOptions(s, v, site, (sign) => fillingOffset(v, site, sign));
}
