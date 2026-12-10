import type { Consist, GameState, LineBlockState } from '../shared/types';
import { lineDef, linePermissionConflict, lineStatus } from './line-blocks';
import { entryConflict } from './station-conflicts';
import { conflictReason, entryClear, trafficWait } from './traffic';
import { portalOfLine } from './portals';
import { departurePrecedence } from './dispatching';
import { opposingCommitment } from './line-commitment';
import { lineTrainOf, virtualLength } from './virtual-line';
import {
  consentReason,
  departInbound,
  inboundStartReason,
  lineOfPortal,
} from './virtual-line-dispatch';
import type { LineTrain } from '../shared/types';

export type LineArrival = {
  arrived: boolean;
  speed: number;
  reason: string | null;
};

const WAITING: LineArrival = { arrived: false, speed: 0, reason: null };

function outboundBusy(s: GameState, line: LineBlockState) {
  const status = lineStatus(s, line.id);
  return (
    status.direction === 'outbound' &&
    (status.consistIds.length > 0 ||
      status.routeIds.length > 0 ||
      line.accepted.length > 0)
  );
}

export function inboundDepartureReason(
  s: GameState,
  line: LineBlockState,
  c: Consist,
) {
  const virtual = inboundStartReason(s, line, c.id);
  if (virtual) return virtual;
  const permission = linePermissionConflict(s, line.id, 'inbound', c.id);
  if (permission) return permission;
  const conflict = entryConflict(s, c);
  if (conflict) return conflictReason(s, conflict);
  const opposing = opposingCommitment(s, c);
  if (opposing) return opposing;
  return outboundBusy(s, line)
    ? `${lineDef(s.network, line.id).name}: Ausfahrt aus Falkenried hat Vorrang.`
    : null;
}

function arrivedAtEnd(s: GameState, lineId: string, t: LineTrain) {
  return (
    t.direction === 'inbound' && t.position >= virtualLength(s, lineId) - 1e-6
  );
}

export function lineArrived(s: GameState, c: Consist) {
  const line = s.lineBlocks.find((l) =>
    l.trains.some((t) => t.consistId === c.id),
  );
  const t = lineTrainOf(s, c.id);
  return !!line && !!t && arrivedAtEnd(s, line.id, t);
}

export function lineArrival(
  s: GameState,
  c: Consist,
  portalId: string,
  departAt: number,
  consent = true,
): LineArrival {
  const t = lineTrainOf(s, c.id);
  const line = lineOfPortal(s, portalId);
  if (t)
    return {
      arrived: arrivedAtEnd(s, line.id, t),
      speed: t.speed,
      reason: null,
    };
  if (s.time < departAt) return WAITING;
  const reason =
    departurePrecedence(s, c.id, portalId) ??
    (consent ? consentReason(s, line, c) : null) ??
    inboundDepartureReason(s, line, c);
  if (!reason) departInbound(s, line, c);
  return { ...WAITING, reason };
}

export function inboundEntryOpen(s: GameState, lineId: string, t: LineTrain) {
  const c = s.consists.find((x) => x.id === t.consistId);
  if (!c) return false;
  return (
    entryClear(s, portalOfLine(s.network, lineId).id) && !entryConflict(s, c)
  );
}

export function onLine(s: GameState, c: Consist) {
  return !!lineTrainOf(s, c.id);
}

export function lineWait(
  s: GameState,
  t: { waitReason: string },
  label: string,
  arrival: LineArrival,
) {
  if (arrival.reason)
    trafficWait(s, t, label, `Wartet beim Nachbarn: ${arrival.reason}`);
  else t.waitReason = '';
}
