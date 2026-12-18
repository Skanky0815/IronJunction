import { freightInboundDirection, freightOrigin } from './freight-direction';
import { tickNeighbourWagonRequests } from './neighbour-wagon-requests';
import { recordBypass } from './freight-pw';
import { FREIGHT_BAGGAGE } from './freight-fleet';
import { freightBaggage } from './freight-fleet';
import { stationArrival, stationOf } from './station-arrival';
import { compositionReason, placementReason } from './freight-ready';
import { requestFreight } from './freight-request';
export { requestFreight } from './freight-request';
import { THROUGH_SERVICES } from './train-services';
import type { Consist, GameState } from '../shared/types';
import { emit } from './engine-events';
import { occupancy, COUPLER_GAP } from './track';
import { announceTrain } from './timetable';
import { admitted } from './dispatching';
import { entryPrecedence } from './dispatcher';
import {
  launchArrival,
  releaseTraffic,
  entryClear,
  entryWaitReason,
  enterTraffic,
} from './traffic';
import {
  advanceFreight,
  completeVisit,
  freightPhase,
  freightWaiting,
  freightWho,
  OUTBOUND_TRACK_BLOCKED,
  transferPortal,
} from './freight-phases';
import { lineArrival, lineWait } from './line-arrival';

export { freightLabels } from './freight-phases';
type Freight = NonNullable<GameState['freight']>;
export function automaticConsist(s: GameState, c: Consist) {
  return (
    !!c.offstage ||
    !!s.westhafenRuns?.some(
      (r) => c.id === r.consistId || c.id === r.coachId,
    ) ||
    c.id === s.passenger?.consistId ||
    c.id === s.counterPassenger?.consistId ||
    THROUGH_SERVICES.some((id) => s[id]?.consistId === c.id) ||
    (!!s.freight &&
      (c.vehicleIds.includes(s.freight.locomotiveId) ||
        c.vehicleIds.includes(FREIGHT_BAGGAGE) ||
        (s.freight.phase !== 'complete' &&
          s.freight.outboundConsistId === c.id)))
  );
}
export function configureFreight(
  s: GameState,
  enabled: boolean,
  interval: number,
) {
  if (!Number.isInteger(interval) || interval < 60 || interval > 7200)
    throw Error('Ungültiger Übergabetakt.');
  if (!s.freight) throw Error('Zuerst den Übergabedienst anfordern.');
  s.freight.enabled = enabled;
  s.freight.interval = interval;
  s.freight.nextDue = s.time + interval;
  emit(
    s,
    enabled
      ? `Wiederkehrende Übergaben: alle ${interval / 60} Betriebsminuten.`
      : 'Weitere Übergaben ausgesetzt; der laufende Umlauf wird beendet.',
  );
}
export function readyReason(s: GameState, c: Consist): string | null {
  if (s.freight?.phase !== 'waiting')
    return 'Die Übergabelok muss erst ihre Wagen zustellen und umsetzen.';
  if (
    c.speed !== 0 ||
    c.target !== null ||
    s.reservations.some((r) => r.consistId === c.id)
  )
    return 'Zuerst anhalten und Fahrstraße auflösen.';
  return (
    compositionReason(
      s,
      c,
      s.vehicles[s.freight!.locomotiveId].length +
        freightBaggage().length +
        COUPLER_GAP,
    ) ?? placementReason(s, c)
  );
}
export function readyFreight(s: GameState, c: Consist) {
  const reason = readyReason(s, c);
  if (reason) throw Error(reason);
  const f = s.freight!;
  f.outboundConsistId = c.id;
  f.outboundIds = [...c.vehicleIds];
  f.outboundEdge = occupancy(s).find((o) => o.consistId === c.id)!.edgeId;
  f.phase = 'collecting';
  f.availableAt = s.time;
  f.waitReason = '';
  f.cooldown = 0;
  emit(
    s,
    `Fertiger Wagenzug auf ${s.network.edges[f.outboundEdge].name} an die Übergabelok gemeldet.`,
    'success',
  );
}
function returnForCollection(s: GameState, f: Freight, c: Consist) {
  if (f.phase !== 'collecting') return false;
  if (
    occupancy(s).some(
      (o) => o.edgeId === f.outboundEdge && o.consistId !== f.outboundConsistId,
    )
  ) {
    freightWaiting(s, OUTBOUND_TRACK_BLOCKED);
    return false;
  }
  const side = transferPortal(s).id;
  const arrival = lineArrival(s, c, side, f.availableAt);
  if (!arrival.arrived) {
    lineWait(s, f, 'Übergabelok', arrival);
    return false;
  }
  const reason = entryPrecedence(s, 'freight', side);
  if (reason || !entryClear(s, side) || !enterTraffic(s, c, side)) {
    freightWaiting(s, reason ?? entryWaitReason(s, side, c));
    return false;
  }
  admitted(s, 'freight');
  f.pwTurnPurpose = 'collecting';
  freightPhase(s, 'pwArriving');
  advanceFreight(s, f, c);
  launchArrival(s, c, side, arrival);
  return true;
}
function freightCooledDown(f: Freight, dt: number) {
  f.cooldown = Math.max(0, f.cooldown - dt);
  if (f.cooldown > 1e-7) return false;
  f.cooldown = 2;
  return true;
}
function announceFreight(s: GameState, f: Freight, c: Consist) {
  if (c.train) return;
  announceTrain(
    s,
    'freight',
    c,
    freightInboundDirection(freightOrigin(s)),
    f.nextDue,
  );
}
function enterScheduledFreight(s: GameState, f: Freight, c: Consist) {
  if (
    s.interlockingMode === 'automatic' &&
    !stationArrival(s, c, stationOf(s.network, f.stationId))
  )
    return freightWaiting(s, 'Kein freies geeignetes Bahnhofsgleis.');
  announceFreight(s, f, c);
  const side = transferPortal(s).id;
  const arrival = lineArrival(s, c, side, Math.max(f.nextDue, f.availableAt));
  if (!arrival.arrived) return lineWait(s, f, freightWho(s), arrival);
  const reason = entryPrecedence(s, 'freight', side);
  if (reason || !enterTraffic(s, c, side)) {
    freightWaiting(s, reason ?? entryWaitReason(s, side, c));
    return;
  }
  admitted(s, 'freight');
  f.nextDue = s.time + f.interval;
  freightPhase(s, 'requested');
  advanceFreight(s, f, c);
  launchArrival(s, c, side, arrival);
}
export function tickFreight(s: GameState, dt: number) {
  tickNeighbourWagonRequests(s, dt);
  advanceFreightService(s, dt);
}

function advanceFreightService(s: GameState, dt: number) {
  const f = s.freight;
  if (!f) return;
  if (f.phase === 'complete') {
    if (f.enabled && s.time >= f.nextDue && s.time >= f.availableAt)
      retryFreight(s, f);
    return;
  }
  if (!freightCooledDown(f, dt)) return;
  const c = s.consists.find((c) => c.id === f.consistId)!;
  if (f.phase === 'scheduled') return enterScheduledFreight(s, f, c);
  if (c.offstage && f.phase === 'departing') return completeVisit(s, f, c);
  if (c.offstage && !returnForCollection(s, f, c)) return;
  const reservation = s.reservations.find((r) => r.consistId === c.id);
  if (f.phase === 'atSignal' && f.stop && reservation?.phase === 'active')
    freightPhase(s, 'arriving');
  if (c.target !== null && reservation?.phase === 'active') f.waitReason = '';
  if (f.phase === 'pwBypass') recordBypass(s, c);
  if (!releaseTraffic(s, c)) return;
  advanceFreight(s, f, c);
}

function retryFreight(s: GameState, f: Freight) {
  try {
    requestFreight(s);
  } catch (error) {
    freightWaiting(
      s,
      error instanceof Error ? error.message : 'Übergabe nicht verfügbar.',
    );
    f.nextDue = s.time + 60;
  }
}
