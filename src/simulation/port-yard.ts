import { operatingRegion } from '../levels/regions';
import { requireNeighbourPortal } from './neighbour-connection';
import type { GameState, StopMarker } from '../shared/types';
import { locomotiveClass, locomotiveClasses } from './locomotive-classes';
import { locomotiveVehicle } from './locomotive-vehicle';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle } from './wagon-vehicles';
import { OWN_FLEET } from './prices';
import { consistLength, occupancy } from './track';
import { parked } from './level-kit';
import { tablePlan } from './level-depot';
import { levelData } from '../levels/catalog';
export function receivingYard(s: GameState) {
  const yard = s.levelId && levelData(s.levelId).regional?.receiving;
  if (!yard) throw Error('Keine Einfahrgruppe für ' + s.levelId);
  return yard;
}
export function engineStand(
  s: GameState,
  stall: number | undefined,
  length: number,
  except?: string,
) {
  if (!stall) return receivingYard(s).home;
  const table = tablePlan(s.network);
  const bay = table.bays.find((b) => b.stall === stall && !b.outdoor);
  if (!bay || length + 0.5 > 2 * table.radius)
    throw Error('Kein passender Lokstand ' + stall);
  const edgeId = bay.track;
  const distance = s.network.edges[edgeId].geometry.length - bay.stopFromEnd;
  if (
    distance < length ||
    occupancy(s).some((o) => o.edgeId === edgeId && o.consistId !== except)
  )
    throw Error('Kein Platz auf Stand ' + stall);
  return { edgeId, distance };
}

export function addLineEngine(s: GameState, model = 'Preußische G 12.1') {
  const fleet = s.region && operatingRegion(s).distribution.transferFleet;
  const stalls = receivingYard(s).stalls;
  if (fleet && (!fleet.length || stalls?.length !== fleet.length))
    throw Error('Übergabeloks und Schuppenstände stimmen nicht überein.');
  const engines = (fleet ?? [model]).map((key, i) => {
    const stall = fleet ? stalls![i] : undefined;
    const spec = fleet
      ? locomotiveClasses.find((v) => v.key === key)
      : locomotiveClass(model);
    if (!spec) throw Error('Unbekannte Übergabelok ' + key);
    const locomotiveId = i ? 'streckenlok-' + (i + 1) : 'streckenlok';
    const home = engineStand(s, stall, spec.length);
    const engine = locomotiveVehicle(spec, locomotiveId, spec.number);
    s.vehicles[locomotiveId] = engine;
    s.consists.push(
      parked(
        locomotiveId,
        [locomotiveId],
        home.edgeId,
        home.distance,
        'Bereit im Bw',
      ),
    );
    return { locomotiveId, home, stall };
  });
  s.transfers.lineEngines = { engines, jobs: [] };
}

function yardHalt(
  edgeId: string,
  distance: number,
  direction: 1 | -1,
): StopMarker {
  return {
    id: `H-${edgeId}${direction === 1 ? '-east' : ''}`,
    kind: 'stop',
    name: `Halt ${edgeId.toUpperCase()}`,
    board: false,
    platform: false,
    position: { edgeId, distance, direction },
  };
}

function placeVans(s: GameState) {
  const plan = receivingYard(s).guardVans;
  if (!plan?.numbers.length) return;
  const { edgeId, distance, numbers } = plan;
  const track = s.network.edges[edgeId];
  const pwg = wagonClasses.find((c) => c.key === 'pwg')!;
  const vans = numbers.map((number, i) =>
    wagonVehicle(pwg, { id: 'reserve-pwg-' + i, number, owner: OWN_FLEET }),
  );
  const c = parked(
    'reserve-pwg',
    vans.map((v) => v.id),
    edgeId,
    distance,
    'Begleitwagen in Reserve',
  );
  for (const v of vans) s.vehicles[v.id] = v;
  if (
    !track ||
    distance > track.geometry.length ||
    distance < consistLength(s, c) ||
    occupancy(s).some((p) => p.edgeId === edgeId)
  )
    throw Error('Kein freies Abstellgleis für die Begleitwagen.');
  s.consists.push(c);
}

function importPortals(s: GameState) {
  const { imports, maxLength } = operatingRegion(s).distribution;
  const ids = new Set(
    imports.flatMap(({ path }) =>
      (['inbound', 'outbound'] as const).map(
        (running) =>
          requireNeighbourPortal(s.network, path.at(-2)!, running).id,
      ),
    ),
  );
  return s.network.portals.map((p) => {
    if (!ids.has(p.id)) return p;
    const zone = Math.max(p.zone, maxLength + 10);
    if (s.network.edges[p.position.edgeId].geometry.length < zone)
      throw Error('Streckenanschluss zu kurz für die Einfuhr · ' + p.id);
    return { ...p, zone };
  });
}
export function openYard(s: GameState) {
  if (s.region) placeVans(s);
  const { tracks, halt } = receivingYard(s);
  s.network = {
    ...s.network,
    portals: s.region ? importPortals(s) : s.network.portals,
    stations: s.network.stations!.map((station) => ({
      ...station,
      freightTrackIds: [...tracks],
    })),
    stopMarkers: [
      ...s.network.stopMarkers,
      ...tracks.map((id) => yardHalt(id, halt, -1)),
      ...(s.region
        ? tracks.map((id) =>
            yardHalt(id, s.network.edges[id].geometry.length - halt, 1),
          )
        : []),
    ],
  };
}
