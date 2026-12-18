import { supplyCapacity } from './locomotive-classes';
import type { Consist, GameState, Vehicle } from '../shared/types';
import { nearestWaterAnchor } from '../shared/vehicle-service-anchors';
import { locate, routeTo } from './track';
import { reversedCopy } from './journey-reversal';
import { turnArrival } from './journey-turns';
import type { TurnOption } from './journey-turns';
import {
  craneStops,
  waterCraneConnection,
  waterCraneSites,
} from './water-cranes';
import { sandConnection, sandOffset, sandSite } from './sand-service';
import type { WaterCraneSite as WaterSite } from './water-cranes';
import type { Goal } from './engine-guards';

type WaterCraneSite = WaterSite | NonNullable<ReturnType<typeof sandSite>>;
type Arrival = { goal: Goal; cost: number };
function candidate(
  s: GameState,
  c: Consist,
  v: Vehicle,
  site: WaterCraneSite,
  direction: 1 | -1,
  facing: 1 | -1,
): Arrival | null {
  const along = fillingOffset(s, v, site, direction * facing);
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
function fillingOffset(
  s: GameState,
  v: Vehicle,
  site: WaterCraneSite,
  sign: number,
) {
  if (site.id === 'sand') return sandOffset(s.network, v, site, sign);
  const pose = {
    ...site.track,
    angle: site.restAngle + (sign === -1 ? Math.PI : 0),
  };
  const anchor = nearestWaterAnchor(v.model, pose, site.ground);
  if (!anchor) return null;
  return (
    (anchor.position.x - site.track.x) * Math.cos(site.restAngle) +
    (anchor.position.y - site.track.y) * Math.sin(site.restAngle)
  );
}

function arrivals(
  s: GameState,
  c: Consist,
  v: Vehicle,
  site: WaterCraneSite,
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
export function waterCraneGoal(
  s: GameState,
  vehicleId: string,
  craneId: string,
  kind: 'water' | 'sand' = 'water',
): Goal | null {
  const v = s.vehicles[vehicleId],
    c = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  const site =
    kind === 'sand'
      ? sandSite(s.network)
      : waterCraneSites(s.network).find((site) => site.id === craneId);
  if (!v || v.kind !== 'locomotive' || !c) throw Error('Lokomotive auswählen.');
  if (!site || site.id !== craneId)
    throw Error('Versorgungsstand im Bw auswählen.');
  if (c.vehicleIds.length !== 1)
    throw Error(
      kind === 'water'
        ? site.id === 'platform'
          ? 'Lok allein zum Bahnhofskran fahren.'
          : 'Lok allein zum Bw-Wasserkran fahren.'
        : 'Lok allein zum Sandturm fahren.',
    );
  const stops = site.id === 'sand' ? [site] : craneStops(s.network, site);
  if (stops.some((stop) => alreadyAligned(s, v, stop))) return null;
  return arrivalGoal(s, c, v, stops);
}
function arrivalGoal(
  s: GameState,
  c: Consist,
  v: Vehicle,
  stops: WaterCraneSite[],
) {
  const best = (reverse: boolean) =>
    stops
      .flatMap((site) => arrivals(s, c, v, site, reverse))
      .sort((a, b) => a.cost - b.cost)[0];
  const forward = best(false);
  const backward = !forward || stops.length > 1 ? best(true) : undefined;
  const option =
    (backward && (!forward || backward.cost < forward.cost)
      ? backward
      : forward
    )?.goal ??
    turnArrival(
      s,
      c,
      stops.flatMap((site) => turnOptions(s, v, site)),
    );
  if (!option)
    throw Error(
      stops[0].id !== 'sand'
        ? 'Wasserkran in dieser Gleisverbindung nicht erreichbar.'
        : 'Sandturm nicht erreichbar.',
    );
  return option;
}

function alreadyAligned(s: GameState, v: Vehicle, site: WaterCraneSite) {
  if (site.id === 'sand') {
    if (!s.workshop.sand) throw Error('Sandlager leer.');
    if (v.sand >= supplyCapacity(v).sand)
      throw Error('Sandbehälter bereits voll.');
    return sandConnection(s, v.id);
  }
  if (!nearestWaterAnchor(v.model, { x: 0, y: 0, angle: 0 }, site.ground))
    throw Error('Für diese Lok ist noch kein Wasserfüllpunkt hinterlegt.');
  return waterCraneConnection(s, v.id, site);
}

function turnOptions(s: GameState, v: Vehicle, site: WaterCraneSite) {
  const edge = s.network.edges[site.edgeId];
  return ([1, -1] as const).flatMap((direction) =>
    ([1, -1] as const).flatMap((facing): TurnOption[] => {
      const along = fillingOffset(s, v, site, direction * facing);
      if (along === null) return [];
      const distance = site.distance - along + (direction * v.length) / 2;
      if (distance < 0 || distance > edge.geometry.length) return [];
      return [{ goal: { edgeId: site.edgeId, distance }, direction, facing }];
    }),
  );
}
