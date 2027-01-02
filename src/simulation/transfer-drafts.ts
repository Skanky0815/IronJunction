import type { GameState, TransferDraft } from '../shared/types';
import { districtDuty } from './district-duty';
import { VISIT_ENGINE } from './collection-plan';
import { stationById } from './neighbour-stock';
import { ownVehicle } from './prices';
import { validWagonNeed } from './transfer-wagon-need';
import { dayOf, inServiceHours } from './service-day';

export function transferDraft(s: GameState, locomotiveId: string) {
  return s.transfers.drafts.find((d) => d.locomotiveId === locomotiveId);
}

function plannedTime(time: number, today: number) {
  return (
    Number.isInteger(time) && dayOf(time) === today && inServiceHours(time)
  );
}

export function validTransferDraft(
  s: GameState,
  draft: TransferDraft,
  reference = s.time,
) {
  const loco = s.vehicles[draft?.locomotiveId];
  const today = dayOf(reference);
  return (
    loco?.kind === 'locomotive' &&
    loco.id !== VISIT_ENGINE &&
    !districtDuty(s, loco.id) &&
    ownVehicle(loco) &&
    !loco.loan &&
    !!stationById(s.network, draft.neighbourId) &&
    plannedTime(draft.departure, today) &&
    (draft.need === undefined ||
      (draft.returnDeparture !== null &&
        validWagonNeed(s, draft.neighbourId, draft.need))) &&
    (draft.returnDeparture === null ||
      (plannedTime(draft.returnDeparture, today) &&
        draft.returnDeparture >= draft.departure))
  );
}

export function discardTransferDraft(s: GameState, locomotiveId: string) {
  s.transfers.drafts = s.transfers.drafts.filter(
    (draft) => draft.locomotiveId !== locomotiveId,
  );
}

export function saveTransferDraft(s: GameState, draft: TransferDraft) {
  if (
    s.interlockingMode !== 'manual' ||
    !validTransferDraft(s, draft) ||
    !s.consists.some(
      (c) => !c.offstage && c.vehicleIds.includes(draft.locomotiveId),
    ) ||
    s.transfers.trips.some((t) => t.locomotiveId === draft.locomotiveId)
  )
    throw Error(
      'Der Entwurf braucht eine eigene Lok und gültige Sollzeiten am heutigen Betriebstag.',
    );
  discardTransferDraft(s, draft.locomotiveId);
  s.transfers.drafts.push(structuredClone(draft));
}
