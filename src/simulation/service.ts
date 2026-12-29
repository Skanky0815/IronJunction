import { depot, repairStands } from './level-depot';
import { overSlagPit, slagPitSpans } from './slag-pit';
import { smokeboxSpan, smokeboxSpans } from './service-spans';
import { sandReason } from './sand-service';
import { connectedCoalCrane } from './coal-sites';
import { availableCoal } from './coal-service';
import { supplyCapacity } from './locomotive-classes';
import { connectedWaterCrane, waterCraneSites } from './water-cranes';
import type { Consist, GameState, Network, ServiceKind } from '../shared/types';
import { servedEngine } from './locomotive-condition';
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
  const sites = depot(s.network)?.waterContinuations;
  if (!sites?.length) return false;
  const pose = vehiclePoses(s).find(
    (p) => p.id === c.vehicleIds[0] && !p.offstage,
  );
  return (
    !!pose &&
    sites.some(
      (site) =>
        pose.edgeId === site.edgeId &&
        Math.abs(pose.distance - site.distance) <= site.tolerance,
    )
  );
}
function waterReason(s: GameState, c: Consist) {
  const connection = connectedWaterCrane(s, c.vehicleIds[0]);
  if (connection) {
    const busy = s.consists.some(
      (other) =>
        other.id !== c.id &&
        other.service?.kind === 'water' &&
        connectedWaterCrane(s, other.vehicleIds[0])?.site.id ===
          connection.site.id,
    );
    return busy ? 'Wasserkran bereits belegt.' : null;
  }
  return waterCraneSites(s.network).length
    ? 'Lok passend am Wasserkran abstellen.'
    : 'Kein Wasserkran vorhanden.';
}
export function standRange(n: Network, edgeId: string, outdoors = true) {
  const outdoor = outdoors ? smokeboxSpan(n, edgeId) : null;
  if (outdoor) return { low: outdoor.low, high: outdoor.high };
  const stand = repairStands(n).find((x) => x.edgeId === edgeId);
  return stand ? { low: stand.serviceLow, high: stand.high } : null;
}
export function inDepot(s: GameState, c: Consist, edgeId?: string) {
  const pose = vehiclePoses(s).find((p) => p.id === c.vehicleIds[0])!;
  const length = s.vehicles[pose.id].length;
  if (edgeId && pose.edgeId !== edgeId) return false;
  const stand = standRange(s.network, pose.edgeId, !!edgeId);
  return (
    !!stand &&
    pose.distance - length / 2 >= stand.low &&
    pose.distance + length / 2 <= stand.high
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
  if (!servedEngine(s, c)) return 'Lok ohne Wagen zum Versorgungsstand fahren.';
  if (c.vehicleIds.length !== 1)
    return 'Loks zuerst trennen, dann den Dienst starten.';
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
  if (kind === 'water')
    return continuing && legacyPlatformWaterService(s, c)
      ? null
      : waterReason(s, c);
  if (kind === 'coal') return coalServiceReason(s, c, continuing);
  if (kind === 'smokebox') {
    if (!smokeboxSpans(s.network).some((p) => inDepot(s, c, p.edgeId)))
      return 'Lok vollständig am Rauchkammerplatz abstellen.';
    return s.vehicles[c.vehicleIds[0]].smokeboxKg
      ? null
      : 'Rauchkammer bereits sauber.';
  }
  return inDepot(s, c) ? null : 'Lok vollständig im Lokschuppen abstellen.';
}

function slagReason(s: GameState, c: Consist) {
  if (!overSlagPit(s, c)) {
    const pits = slagPitSpans(s.network);
    if (!pits.length) return 'Keine Schlackengrube vorhanden.';
    return pits.length === 1
      ? 'Lok über der Schlackengrube auf ' + pits[0].label + ' abstellen.'
      : 'Lok über einer Schlackengrube abstellen.';
  }
  return s.vehicles[c.vehicleIds[0]].slagKg ? null : 'Aschkasten bereits leer.';
}

function coalServiceReason(s: GameState, c: Consist, continuing: boolean) {
  const site = connectedCoalCrane(s, c.vehicleIds[0]);
  if (!site) return 'Lok passend am Bekohlungskran abstellen.';
  if (
    s.consists.some(
      (other) =>
        other.id !== c.id &&
        other.service?.kind === 'coal' &&
        connectedCoalCrane(s, other.vehicleIds[0])?.id === site.id,
    )
  )
    return 'Bekohlungskran bereits belegt.';
  if (continuing) return null;
  if (availableCoal(s, site) <= 1e-4)
    return 'Kohlenbansen leer. Kohlewagen anliefern und entladen.';
  const v = s.vehicles[c.vehicleIds[0]];
  return supplyCapacity(v).fuel - v.fuel <= 1e-7
    ? 'Kohlenkasten bereits voll.'
    : null;
}
