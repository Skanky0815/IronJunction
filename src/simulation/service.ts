import { overSlagPit } from './slag-pit';
import { shedTracks, SMOKEBOX_TRACK, smokeboxSpan } from './service-spans';
import { sandReason } from './sand-service';
import { coalCraneConnection, coalCraneSites } from './coal-sites';
import { stock } from './economy-state';
import { supplyCapacity } from './locomotive-classes';
import {
  craneStops,
  waterCraneConnection,
  waterCraneSites,
} from './water-cranes';
import type { Consist, GameState, ServiceKind } from '../shared/types';
import { vehiclePoses } from './track';

export const WATER_CRANE_TIMING = { swing: 3, return: 5 };

export const SERVICE_DURATION: Record<ServiceKind, number> = {
  deslag: 60,
  smokebox: 120,
  sand: 30,
  coal: 30,
  water: 45,
  repair: 120,
};
export function cancellableService(service: Consist['service']) {
  const kind = service?.kind;
  return kind === 'sand' || kind === 'deslag' || kind === 'smokebox'
    ? kind
    : null;
}

export function legacyPlatformWaterService(s: GameState, c: Consist) {
  const locomotive = c.vehicleIds.find(
    (id) => s.vehicles[id].kind === 'locomotive',
  );
  const pose = vehiclePoses(s).find((p) => p.id === locomotive);
  return pose?.edgeId === 'g1' && Math.abs(pose.distance - 300) <= 6;
}
function waterReason(s: GameState, c: Consist) {
  for (const site of waterCraneSites(s.network)) {
    const stops = craneStops(s.network, site);
    const connected = (train: Consist) =>
      stops.some((stop) => waterCraneConnection(s, train.vehicleIds[0], stop));
    if (!connected(c)) continue;
    if (
      s.consists.some(
        (other) =>
          other.id !== c.id &&
          other.service?.kind === 'water' &&
          connected(other),
      )
    )
      return 'Wasserkran bereits belegt.';
    return null;
  }
  return s.network.platformCrane
    ? 'Lok passend am Wasserkran abstellen.'
    : 'Lok passend am Bw-Wasserkran vor dem Schuppen abstellen.';
}
export function inDepot(s: GameState, c: Consist, edgeId?: string) {
  const pose = vehiclePoses(s).find((p) => p.id === c.vehicleIds[0])!;
  const length = s.vehicles[pose.id].length;
  if (edgeId && pose.edgeId !== edgeId) return false;
  if (edgeId === SMOKEBOX_TRACK) {
    const span = smokeboxSpan(s.network);
    return (
      !!span &&
      pose.distance - length / 2 >= span.low &&
      pose.distance + length / 2 <= span.high
    );
  }
  const edge = s.network.edges[pose.edgeId];
  return (
    shedTracks(s.network).includes(pose.edgeId) &&
    pose.distance - length / 2 >= edge.geometry.length - 60 &&
    pose.distance + length / 2 <= edge.geometry.length
  );
}
export function canService(
  s: GameState,
  c: Consist,
  kind: ServiceKind = 'coal',
  continuing = false,
): string | null {
  if (c.service) return 'Lokdienst läuft bereits.';
  if (
    c.speed !== 0 ||
    c.target !== null ||
    s.reservations.some((r) => r.consistId === c.id)
  )
    return c.journey
      ? 'Ankunft am Versorgungsstand abwarten. Der Fahrweg wird am Halt automatisch freigegeben.'
      : 'Anhalten und Fahrstraße auflösen.';
  if (
    c.vehicleIds.length !== 1 ||
    s.vehicles[c.vehicleIds[0]].kind !== 'locomotive'
  )
    return 'Lok allein ohne Wagen zum Versorgungsstand fahren.';
  return serviceReason(s, c, kind, continuing);
}

function serviceReason(
  s: GameState,
  c: Consist,
  kind: ServiceKind,
  continuing: boolean,
) {
  if (kind === 'deslag') return slagReason(s, c);
  if (kind === 'sand') return sandReason(s, s.vehicles[c.vehicleIds[0]]);
  if (kind === 'water') return waterReason(s, c);
  if (kind === 'coal') return coalServiceReason(s, c, continuing);
  if (kind === 'smokebox') {
    if (!inDepot(s, c, SMOKEBOX_TRACK))
      return 'Lok vollständig am Rauchkammerplatz abstellen.';
    return s.vehicles[c.vehicleIds[0]].smokeboxKg
      ? null
      : 'Rauchkammer bereits sauber.';
  }
  return inDepot(s, c) ? null : 'Lok vollständig im Lokschuppen abstellen.';
}

function slagReason(s: GameState, c: Consist) {
  if (!overSlagPit(s, c))
    return 'Lok über der Schlackengrube auf Bw-Gleis 4 abstellen.';
  return s.vehicles[c.vehicleIds[0]].slagKg ? null : 'Aschkasten bereits leer.';
}

function coalServiceReason(s: GameState, c: Consist, continuing: boolean) {
  const [site] = coalCraneSites(s.network);
  if (!site || !coalCraneConnection(s, c.vehicleIds[0], site))
    return 'Lok passend am Bekohlungskran abstellen.';
  if (continuing) return null;
  if (stock(s, 'bw', 'Kohle') <= 1e-7)
    return 'Kohlenbansen leer. Kohlewagen anliefern und entladen.';
  const v = s.vehicles[c.vehicleIds[0]];
  return supplyCapacity(v).fuel - v.fuel <= 1e-7
    ? 'Kohlenkasten bereits voll.'
    : null;
}
