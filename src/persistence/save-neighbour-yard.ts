import type { GameState, TransferTrip } from '../shared/types';
import { neighbourYard } from '../simulation/neighbour-yard-layout';
import { usesReceivingTrack } from '../simulation/neighbour-yard';
import { portalNeighbour } from '../simulation/line-run';
import { stationById } from '../simulation/neighbour-stock';
import { shape } from './save-shape';

const noteShape = {
  vehicleId: '',
  orderId: '',
  destination: '',
  setOut: false,
};

export function validYardAssignment(s: GameState, trip: TransferTrip) {
  if (
    (trip.returnDeparted !== undefined &&
      typeof trip.returnDeparted !== 'boolean') ||
    (trip.nextPickupCheck !== undefined &&
      (!Number.isFinite(trip.nextPickupCheck) || trip.nextPickupCheck < 0))
  )
    return false;
  return validWagonNote(s, trip) && validTrackChoice(trip);
}

function validWagonNote(s: GameState, trip: TransferTrip) {
  if (trip.note === undefined) return trip.tracks === undefined;
  if (
    !trip.draft ||
    !trip.offered ||
    !Array.isArray(trip.note) ||
    new Set(trip.note.map((w) => w?.vehicleId)).size !== trip.note.length ||
    !trip.note.every(
      (w) =>
        w &&
        shape(
          {
            ...w,
            destination: w.destination === null ? '' : w.destination,
            orderId: w.orderId === null ? '' : w.orderId,
          },
          noteShape,
        ) &&
        s.vehicles[w.vehicleId]?.kind === 'wagon',
    )
  )
    return false;
  return true;
}

function validTrackChoice(trip: TransferTrip) {
  if (!trip.note) return !trip.tracks;
  if (trip.tracks === undefined) return trip.phase === 'ordered';
  const layout = neighbourYard(trip.neighbourId);
  return (
    layout.some(
      (g) => g.id === trip.tracks?.receiving && g.roles.includes('receive'),
    ) &&
    (trip.tracks.setOut === null
      ? !trip.note.some((w) => w.setOut)
      : layout.some(
          (g) =>
            g.id === trip.tracks?.setOut &&
            (g.roles.includes('setOut') || g.roles.includes('park')),
        ))
  );
}

function parkedAt(s: GameState, vehicleId: string, neighbourId: string) {
  const consist = s.consists.find((c) => c.vehicleIds.includes(vehicleId));
  const portal = s.network.portals.find((p) => p.id === consist?.offstage);
  return (
    s.vehicles[vehicleId]?.kind === 'wagon' &&
    portal &&
    portalNeighbour(portal) === neighbourId
  );
}

export function validateNeighbourYards(s: GameState) {
  const ids = new Set<string>();
  const metres = new Map<string, number>();
  for (const w of s.transfers.parkedWagons) {
    if (!shape(w, { vehicleId: '', neighbourId: '', track: '' }))
      throw Error('Ungültig abgestellter Wagen.');
    const track = neighbourYard(w.neighbourId).find((g) => g.id === w.track);
    if (
      !track ||
      !parkedAt(s, w.vehicleId, w.neighbourId) ||
      ids.has(w.vehicleId)
    )
      throw Error('Ungültige Abstellung beim Nachbarbahnhof.');
    const key = `${w.neighbourId}/${w.track}`;
    const length = (metres.get(key) ?? 0) + s.vehicles[w.vehicleId].length;
    if (length > track.length + 1e-6) throw Error('Nachbargleis ist zu kurz.');
    metres.set(key, length);
    ids.add(w.vehicleId);
  }
  validateDestinations(s);
  validateReceivingTracks(s);
}

function validateDestinations(s: GameState) {
  for (const [id, destination] of Object.entries(s.transfers.wagonDestinations))
    if (
      typeof destination !== 'string' ||
      s.vehicles[id]?.kind !== 'wagon' ||
      !stationById(s.network, destination)
    )
      throw Error('Ungültiges Wagenziel.');
}

function validateReceivingTracks(s: GameState) {
  const reserved = new Set<string>();
  for (const trip of s.transfers.trips) {
    if (!trip.tracks || !usesReceivingTrack(s, trip)) continue;
    const key = `${trip.neighbourId}/${trip.tracks.receiving}`;
    if (reserved.has(key))
      throw Error('Doppelt belegtes Aufnahmegleis beim Nachbarn.');
    reserved.add(key);
  }
}
