import { supplyCapacity } from './locomotive-classes';
import type { Consist, GameState, Vehicle } from '../shared/types';
import { nearestWaterAnchor } from '../shared/vehicle-service-anchors';
import { craneOptions, craneArrivals } from './crane-approach';
import { servedEngine } from './locomotive-condition';
import { turnArrival } from './journey-turns';
import {
  craneStops,
  waterCraneConnection,
  waterCraneSites,
} from './water-cranes';
import { sandConnection, sandOffset, sandSite } from './sand-service';
import type { WaterCraneSite as WaterSite } from './water-cranes';
import type { Goal } from './engine-guards';

type WaterCraneSite = WaterSite | NonNullable<ReturnType<typeof sandSite>>;
function fillingOffset(
  s: GameState,
  v: Vehicle,
  site: WaterCraneSite,
  sign: number,
) {
  if (site.kind === 'sand') return sandOffset(s.network, v, site, sign);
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

export function waterCraneGoal(
  s: GameState,
  vehicleId: string,
  craneId: string,
  kind: 'water' | 'sand' = 'water',
): Goal | null {
  const selected = s.vehicles[vehicleId],
    c = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  const site =
    kind === 'sand'
      ? sandSite(s.network, craneId)
      : waterCraneSites(s.network).find((site) => site.id === craneId);
  if (selected?.kind !== 'locomotive' || !c)
    throw Error('Lokomotive auswählen.');
  if (!site || site.id !== craneId)
    throw Error('Versorgungsstand im Bw auswählen.');
  const v = servedEngine(s, c);
  if (!v)
    throw Error(
      kind === 'water'
        ? site.kind === 'water' && site.secondEdgeId
          ? 'Lok ohne Wagen zum Bahnhofskran fahren.'
          : 'Lok ohne Wagen zum Wasserkran fahren.'
        : 'Lok ohne Wagen zum Sandturm fahren.',
    );
  const stops = site.kind === 'sand' ? [site] : craneStops(s.network, site);
  if (stops.some((stop) => alreadyAligned(s, v, stop))) return null;
  return arrivalGoal(s, c, v, stops);
}
function arrivalGoal(
  s: GameState,
  c: Consist,
  v: Vehicle,
  stops: WaterCraneSite[],
) {
  const options = stops.flatMap((site) => supplyOptions(s, v, site));
  const best = (reverse: boolean) =>
    craneArrivals(s, c, v, options, reverse)[0];
  const forward = best(false);
  const backward = !forward || stops.length > 1 ? best(true) : undefined;
  const option =
    (backward && (!forward || backward.cost < forward.cost)
      ? backward
      : forward
    )?.goal ?? turnArrival(s, c, options);
  if (!option)
    throw Error(
      stops[0].kind !== 'sand'
        ? 'Wasserkran in dieser Gleisverbindung nicht erreichbar.'
        : 'Sandturm nicht erreichbar.',
    );
  return option;
}

function alreadyAligned(s: GameState, v: Vehicle, site: WaterCraneSite) {
  if (site.kind === 'sand') {
    if (!s.workshop.sand) throw Error('Sandlager leer.');
    if (v.sand >= supplyCapacity(v).sand)
      throw Error('Sandbehälter bereits voll.');
    return sandConnection(s, v.id, site.id);
  }
  if (!nearestWaterAnchor(v.model, { x: 0, y: 0, angle: 0 }, site.ground))
    throw Error('Für diese Lok ist noch kein Wasserfüllpunkt hinterlegt.');
  return waterCraneConnection(s, v.id, site);
}

export function supplyOptions(s: GameState, v: Vehicle, site: WaterCraneSite) {
  return craneOptions(s, v, site, (sign) => fillingOffset(s, v, site, sign));
}
