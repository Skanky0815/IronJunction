import { groupBlocked } from './wagon-handover';
import { slotRuns } from './operating-runs';
import { freightInboundDirection, freightOrigin } from './freight-direction';
import { tickNeighbourWagonRequests } from './neighbour-wagon-requests';
import { recordBypass } from './freight-pw';
import { freightVanId } from './freight-fleet';
import { freightBaggage } from './freight-fleet';
import { stationArrival, stationOf } from './station-arrival';
import { compositionReason, placementReason } from './freight-ready';
import { requestFreight } from './freight-request';
export { requestFreight } from './freight-request';
import { regularRun } from './operating-runs';
import type { Consist, GameState } from '../shared/types';
import { emit } from './engine-events';
import { occupancy, COUPLER_GAP } from './track';
import { announceTrain } from './timetable';
import { admitRun } from './run-entry';
import { moveRun, type Movement } from './run-cycle';
import {
  advanceFreight,
  completeVisit,
  freightPhase,
  freightWaiting,
  freightWho,
  OUTBOUND_TRACK_BLOCKED,
  transferPortal,
} from './freight-phases';
export { freightLabels } from './freight-phases';
type Freight = NonNullable<GameState['freight']>;
export function automaticConsist(s: GameState, c: Consist) {
  return (
    !!c.offstage ||
    !!regularRun(s, c.id) ||
    slotRuns(s).some((r) => c.id === r.coachId) ||
    (!!s.freight &&
      (c.vehicleIds.includes(s.freight.locomotiveId) ||
        c.vehicleIds.includes(freightVanId(s)) ||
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
  if (groupBlocked(s, c)) return 'Zuerst anhalten und Fahrstraße auflösen.';
  return (
    compositionReason(
      s,
      c,
      s.vehicles[s.freight!.locomotiveId].length +
        freightBaggage(s).length +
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
  admitRun(s, c, f, {
    service: 'freight',
    portal: transferPortal(s).id,
    label: 'Übergabelok',
    begin: () => {
      f.pwTurnPurpose = 'collecting';
      freightPhase(s, 'pwArriving');
      advanceFreight(s, f, c);
    },
  });
  return !c.offstage;
}
function announceFreight(s: GameState, f: Freight, c: Consist) {
  if (c.train) return;
  announceTrain(
    s,
    'freight',
    c,
    freightInboundDirection(s.network, freightOrigin(s)),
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
  admitRun(s, c, f, {
    service: 'freight',
    portal: transferPortal(s).id,
    label: freightWho(s),
    begin: () => {
      f.nextDue = s.time + f.interval;
      freightPhase(s, 'requested');
      advanceFreight(s, f, c);
    },
  });
}
export function tickFreight(s: GameState, dt: number) {
  tickNeighbourWagonRequests(s, dt);
  advanceFreightService(s, dt);
}

export function advanceFreightService(s: GameState, dt: number) {
  const f = s.freight;
  if (f && freightReady(s, f))
    moveRun(s, f, dt, (c) => freightMovement(s, f, c));
}
export function freightReady(s: GameState, f: Freight) {
  if (f.phase !== 'complete') return true;
  if (f.enabled && s.time >= f.nextDue && s.time >= f.availableAt)
    retryFreight(s, f);
  return false;
}
export function freightMovement(
  s: GameState,
  f: Freight,
  c: Consist,
): Movement {
  return {
    enter: () => enterScheduledFreight(s, f, c),
    offstage: () => {
      if (f.phase === 'departing') completeVisit(s, f, c);
      else returnForCollection(s, f, c);
    },
    observe: () => {
      if (f.phase === 'pwBypass') recordBypass(s, c);
    },
    signal: () => {
      if (f.stop) freightPhase(s, 'arriving');
    },
    proceed: () => advanceFreight(s, f, c),
  };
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
