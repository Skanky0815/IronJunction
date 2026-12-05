import type { Consist, GameState, Vehicle } from '../shared/types';
import { nearestCoalAnchor } from '../shared/coal-service-anchors';
import { locate, routeTo } from './track';
import { reversedCopy } from './journey-reversal';
import { turnArrival } from './journey-turns';
import type { TurnOption } from './journey-turns';
import {
  COAL_CRANE_REACH,
  coalCraneConnection,
  coalCraneSites,
} from './coal-sites';
import type { CoalCraneSite } from './coal-sites';
import type { Goal } from './engine-guards';

type Arrival = { goal: Goal; cost: number };
function candidate(
  s: GameState,
  c: Consist,
  v: Vehicle,
  site: CoalCraneSite,
  direction: 1 | -1,
  facing: 1 | -1,
): Arrival | null {
  const along = fillingOffset(v, site, direction * facing);
  if (along === null) return null;
  const distance = site.distance - along + (direction * v.length) / 2;
  const edge = s.network.edges[site.edgeId];
  if (distance < 0 || distance > edge.geometry.length) return null;
  const route = routeTo(
    s.network,
    locate(s.network, c.path, c.head),
    site.edgeId,
    distance,
    true,
  );
  if (!route || route.legs.at(-1)?.direction !== direction) return null;
  return { goal: { edgeId: site.edgeId, distance }, cost: route.distance };
}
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
  if (Math.abs(perpendicular) > COAL_CRANE_REACH) return null;
  const squared = COAL_CRANE_REACH ** 2 - perpendicular ** 2,
    reachAlong = squared < 1e-8 ? 0 : Math.sqrt(squared);
  return (
    (anchor.position.x - site.track.x) * Math.cos(site.restAngle) +
    (anchor.position.y - site.track.y) * Math.sin(site.restAngle) -
    reachAlong
  );
}

function arrivals(
  s: GameState,
  c: Consist,
  v: Vehicle,
  site: CoalCraneSite,
  reverse: boolean,
) {
  const copy = reverse ? reversedCopy(s, c) : c;
  const facing = reverse ? (v.facing === 1 ? -1 : 1) : v.facing;
  return ([1, -1] as const)
    .flatMap((d) => {
      const option = candidate(s, copy, v, site, d, facing);
      return option ? [option] : [];
    })
    .sort((a, b) => a.cost - b.cost);
}
export function coalCraneGoal(
  s: GameState,
  vehicleId: string,
  craneId: string,
): Goal | null {
  const v = s.vehicles[vehicleId],
    c = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  const site = coalCraneSites(s.network).find((site) => site.id === craneId);
  if (!v || v.kind !== 'locomotive' || !c) throw Error('Lokomotive auswählen.');
  if (!site || site.id !== 'bw') throw Error('Bekohlungskran im Bw auswählen.');
  if (c.vehicleIds.length !== 1)
    throw Error('Lok allein zum Bw-Bekohlungskran fahren.');
  if (!nearestCoalAnchor(v.model, { x: 0, y: 0, angle: 0 }, site.ground))
    throw Error('Für diese Lok ist noch kein Kohlefüllpunkt hinterlegt.');
  if (coalCraneConnection(s, vehicleId, site)) return null;
  const option =
    arrivals(s, c, v, site, false)[0]?.goal ??
    arrivals(s, c, v, site, true)[0]?.goal ??
    turnArrival(s, c, turnOptions(s, v, site));
  if (!option)
    throw Error('Bekohlungskran in dieser Gleisverbindung nicht erreichbar.');
  return option;
}

function turnOptions(s: GameState, v: Vehicle, site: CoalCraneSite) {
  const edge = s.network.edges[site.edgeId];
  return ([1, -1] as const).flatMap((direction) =>
    ([1, -1] as const).flatMap((facing): TurnOption[] => {
      const along = fillingOffset(v, site, direction * facing);
      if (along === null) return [];
      const distance = site.distance - along + (direction * v.length) / 2;
      if (distance < 0 || distance > edge.geometry.length) return [];
      return [{ goal: { edgeId: site.edgeId, distance }, direction, facing }];
    }),
  );
}
