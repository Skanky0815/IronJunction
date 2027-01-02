import type { GameState } from '../shared/types';
import { operatingRegion } from '../levels/regions';
import { neighbourPortal } from './neighbour-connection';
import { placeWagon, reserveWagon } from './neighbour-start-stock';
import { parked } from './level-kit';
import { OWN_FLEET } from './prices';
import { consistLength, occupancy } from './track';
import { neighbourYard } from './neighbour-yard-layout';
import { parkedLength } from './neighbour-yard-work';

export function stockPortal(s: GameState, station: string) {
  const region = operatingRegion(s);
  const seen = new Set([station]);
  for (const id of seen) {
    if (neighbourPortal(s.network, id, 'inbound')) return id;
    for (const { a, b } of region.lines) {
      const other = a === id ? b : b === id ? a : null;
      if (other && other !== s.levelId) seen.add(other);
    }
  }
  throw Error('Keine Verbindung für den Wagenbestand in ' + station);
}

type Place = { id: string; name: string; portalIds: string[] };
function localGroup(
  s: GameState,
  place: Place,
  ids: string[],
  edge: string,
  head: number,
) {
  const c = parked(
    'bestand-' + ids[0],
    ids,
    edge,
    head,
    'Leerwagen · ' + place.name,
  );
  const length = consistLength(s, c);
  if (
    head > s.network.edges[edge].geometry.length ||
    head < length ||
    occupancy(s).some(
      (p) => p.edgeId === edge && p.low < head && p.high > head - length,
    )
  )
    throw Error('Kein Platz für den Wagenbestand auf ' + edge);
  s.consists.push(c);
}

export function placeRegionalStock(s: GameState) {
  const r = operatingRegion(s);
  for (const [id, groups] of Object.entries(r.openingStock ?? {})) {
    const station = { id, name: r.places[id].name, portalIds: [] };
    const local = id === s.levelId;
    const via = local ? id : stockPortal(s, id);
    for (const [key, first, count, track, edge, head] of groups) {
      if (local && !edge) continue;
      const ids = placeCars(s, station, via, key, first, count, track);
      if (local) localGroup(s, station, ids, edge!, head!);
      else if (
        parkedLength(s, id, track) >
        (neighbourYard(id).find((t) => t.id === track)?.length ?? 0)
      )
        throw Error('Kein Platz für den Wagenbestand in ' + station.name);
    }
  }
}

function placeCars(
  s: GameState,
  station: Place,
  via: string,
  key: string,
  first: number,
  count: number,
  track: string,
) {
  const ids: string[] = [];
  for (let i = 0; i < count; i++) {
    const entry = { key, number: first + i, track };
    if (station.id !== s.levelId) placeWagon(s, station, entry, via);
    else {
      const v = reserveWagon(station, entry);
      s.vehicles[v.id] = { ...v, owner: OWN_FLEET, homeStation: station.name };
      ids.push(v.id);
    }
  }
  return ids;
}
