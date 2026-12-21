import {
  wagonReleaseReason,
  groupBlocked,
  groupPosition,
} from './wagon-handover';
import { freightPlan } from './level-freight';
import { freightPickupBrakes } from './freight-brake-service';
import { stationOf } from './station-arrival';
import type { Consist, GameState, Vehicle } from '../shared/types';

import { consistLength, COUPLER_GAP } from './track';
import { MAX_VISITING_TRAIN_LENGTH } from './traffic';
import { freightVanId } from './freight-fleet';

export function compositionReason(
  s: GameState,
  c: Consist,
  serviceLength: number,
  locomotive?: Vehicle,
): string | null {
  if (c.vehicleIds.includes(freightVanId(s)))
    return 'Der Pw gehört zur Übergabelok und ist keine Fracht.';
  if (c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive'))
    return 'Rangierlok abkuppeln und das Übergabegleis räumen.';
  const reason = wagonReleaseReason(s, c.vehicleIds);
  if (reason) return reason;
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
  const margin = freightPlan(s).clearance;
  if (margin === undefined) return 'Keine Übergabe auf Abruf vorgesehen.';
  const reason = groupPosition(
    s,
    c,
    stationOf(s.network, stationId).trackIds,
    margin,
  );
  if (reason === 'outside')
    return `Wagen vollständig zwischen den Grenzbereichen eines Übergabegleises abstellen (${margin} m Abstand zu beiden Enden).`;
  if (reason === 'occupied')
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
      !groupBlocked(s, c) &&
      !compositionReason(s, c, serviceLength, locomotive) &&
      !placementReason(s, c, stationId),
  );
}
