import { terminalHold } from './regional-platform';
import type { Consist, GameState, ServiceId } from '../shared/types';
import { entryConflict, moveConflict } from './station-conflicts';
import type { Itinerary } from './station-conflicts';
import { conflictReason } from './traffic';
import { departurePrecedence, precedenceReason } from './dispatching';
import { opposingCommitment, throughCommitment } from './line-commitment';
import { consentReason, lineOfPortal } from './virtual-line-dispatch';

export function automaticDispatch(s: GameState) {
  return s.interlockingMode === 'automatic';
}

export function advanceReason(s: GameState, c: Consist, own?: Itinerary) {
  if (!automaticDispatch(s)) return null;
  const conflict = own ? moveConflict(s, c, own) : moveConflict(s, c);
  return conflict ? conflictReason(s, conflict) : null;
}

export function entryReason(s: GameState, c: Consist) {
  if (!automaticDispatch(s)) return null;
  const conflict = entryConflict(s, c);
  if (conflict) return conflictReason(s, conflict);
  return opposingCommitment(s, c);
}

export function entryPrecedence(
  s: GameState,
  service: ServiceId,
  portalId: string,
  consistId?: string,
) {
  return automaticDispatch(s)
    ? precedenceReason(s, service, portalId, consistId)
    : null;
}

export function departureReason(s: GameState, c: Consist, portalId: string) {
  return (
    terminalHold(s, c) ??
    consentReason(s, lineOfPortal(s, portalId), c) ??
    (automaticDispatch(s) ? throughCommitment(s, c, portalId) : null) ??
    departurePrecedence(s, c.id, portalId) ??
    entryReason(s, c)
  );
}
