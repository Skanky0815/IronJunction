import { imminentMeeting } from './line-commitment';
import { runLimit } from './line-run';
import { takePassage, waitsForPassage } from './linked-schedule';
import { localName } from './level-services';
import type { Consist, GameState, LineBlockState } from '../shared/types';
import {
  lineDef,
  linePermissionConflict,
  lineRoutes,
  lineStatus,
} from './line-blocks';
import { entryClear, trafficWait } from './traffic';
import { trainName } from './neighbours';
import { serviceExit } from './service-portals';
import { travelOf, portalOfLine } from './portals';
import { departureReason, entryReason } from './dispatcher';
import { lineTrainOf, virtualLength } from './virtual-line';
import {
  departInbound,
  inboundStartReason,
  lineOfPortal,
} from './virtual-line-dispatch';
import { isRescue } from './rescue-precedence';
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

function readyPassenger(s: GameState, line: LineBlockState, c: Consist) {
  if (s.interlockingMode !== 'automatic') return null;
  const freight = s.freight;
  if (
    !s.linked?.reliefs?.length &&
    (line.trains.length ||
      !freight ||
      !s.consists.some((c) => c.id === freight.consistId && !c.offstage))
  )
    return null;
  const ready = [
    s.passenger,
    s.counterPassenger,
    ...(s.linked?.reliefs ?? []),
  ].find(
    (p) =>
      p &&
      (p.phase === 'departing' ||
        (s.linked?.reliefs?.length && p.phase === 'boarding')) &&
      serviceExit(s.network, 'passenger', travelOf(p.direction)).lineId ===
        line.id,
  );
  const other = ready && s.consists.find((x) => x.id === ready.consistId);
  if (other && imminentMeeting(s, other, c)) return null;
  return ready
    ? `Ausfahrt von ${trainName(s, ready.consistId)} aus ${localName(s)} hat Vorrang.`
    : null;
}

export function inboundDepartureReason(
  s: GameState,
  line: LineBlockState,
  c: Consist,
) {
  const virtual = inboundStartReason(s, line, c.id);
  if (virtual) return virtual;
  const permission = linePermissionConflict(s, line.id, 'inbound', c.id);
  if (permission && line.block?.kind !== 'permission') return permission;
  if (s.interlockingMode === 'manual' && line.direction === 'outbound') {
    const routes = lineRoutes(s, lineStatus(s, line.id));
    const hold = routes.length
      ? ` Fahrstraße ${routes.join(', ')} verhindert den Wechsel.`
      : '';
    return `${lineDef(s.network, line.id).name}: Blockrichtung Ausfahrt. Ausfahrterlaubnis zurückgeben oder Rückblock abwarten.${hold}`;
  }
  if (outboundBusy(s, line))
    return `${lineDef(s.network, line.id).name}: Ausfahrt aus ${localName(s)} hat Vorrang.`;
  return isRescue(s, c.id) ? null : readyPassenger(s, line, c);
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
  announce = true,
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
  if (waitsForPassage(s, c, portalId))
    return {
      ...WAITING,
      reason: 'Zug hat den Nachbarbahnhof noch nicht verlassen.',
    };
  return startArrival(s, c, portalId, line, announce);
}
function startArrival(
  s: GameState,
  c: Consist,
  portalId: string,
  line: LineBlockState,
  announce: boolean,
): LineArrival {
  const received = takePassage(s, c, portalId);
  const reason =
    departureReason(s, c, portalId) ?? inboundDepartureReason(s, line, c);
  if (reason) return { ...WAITING, reason };
  departInbound(s, line, c, announce);
  if (!received) return WAITING;
  line.trains.at(-1)!.position = virtualLength(s, line.id);
  if (!(received.speed > 0)) return WAITING;
  return {
    arrived: true,
    speed: Math.min(received.speed, runLimit(s, c)),
    reason: null,
  };
}

export function inboundEntryOpen(s: GameState, lineId: string, t: LineTrain) {
  const c = s.consists.find((x) => x.id === t.consistId);
  if (!c) return false;
  return (
    entryClear(s, portalOfLine(s.network, lineId).id) && !entryReason(s, c)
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
