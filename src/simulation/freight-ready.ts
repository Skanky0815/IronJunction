import { freightPickupBrakes } from './freight-brake-service';
import { stationOf } from './station-arrival';
import type { Consist, GameState, Vehicle } from '../shared/types';
import { departureReady } from './economy-wagons';
import { consistLength, occupancy, COUPLER_GAP } from './track';
import { MAX_VISITING_TRAIN_LENGTH } from './traffic';
import { FREIGHT_BAGGAGE } from './freight-fleet';

export function compositionReason(
  s: GameState,
  c: Consist,
  serviceLength: number,
  locomotive?: Vehicle,
): string | null {
  if (c.vehicleIds.includes(FREIGHT_BAGGAGE))
    return 'Der Pw gehört zur Übergabelok und ist keine Fracht.';
  if (c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive'))
    return 'Rangierlok abkuppeln und das Übergabegleis räumen.';
  if (c.vehicleIds.some((id) => !departureReady(s, id)))
    return 'Wagenaufträge zuerst durch Beladen oder Entladen am richtigen Anschluss abschließen.';
  if (
    consistLength(s, c) + serviceLength + COUPLER_GAP >
    MAX_VISITING_TRAIN_LENGTH
  )
    return 'Abholzug einschließlich Lok und Pw darf höchstens 200 m lang sein.';
  return freightPickupBrakes(s, c, locomotive);
}
export function placementReason(
  s: GameState,
  c: Consist,
  stationId = s.freight?.stationId,
): string | null {
  if (c.offstage) return 'Wagen müssen in der Betriebsstelle stehen.';
  const own = occupancy(s).filter((o) => o.consistId === c.id),
    edgeId = own[0]?.edgeId;
  if (
    !stationOf(s.network, stationId).trackIds.includes(edgeId) ||
    own.some(
      (o) =>
        o.edgeId !== edgeId ||
        o.low < 90 ||
        o.high > s.network.edges[edgeId].geometry.length - 90,
    )
  )
    return 'Wagen vollständig zwischen den Grenzbereichen eines Übergabegleises abstellen (90 m Abstand zu beiden Enden).';
  if (occupancy(s).some((o) => o.edgeId === edgeId && o.consistId !== c.id))
    return 'Das Übergabegleis muss außer dem fertigen Wagenzug frei sein.';
  return null;
}

export function hasFreightCollection(
  s: GameState,
  serviceLength: number,
  stationId = s.freight?.stationId,
  locomotive?: Vehicle,
) {
  return s.consists.some(
    (c) =>
      c.vehicleIds.length > 0 &&
      c.speed === 0 &&
      c.target === null &&
      !s.reservations.some((r) => r.consistId === c.id) &&
      !compositionReason(s, c, serviceLength, locomotive) &&
      !placementReason(s, c, stationId),
  );
}
