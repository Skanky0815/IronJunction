import { THROUGH_SERVICES } from './train-services';
import { syncCargoVehicle } from './cargo';
import { departureReady, loadAtNeighbour } from './economy-wagons';
import type { Consist, GameState } from '../shared/types';
import { emit } from './engine-events';
import { announceByRadio } from './radio';
import { consistLength, occupancy, COUPLER_GAP } from './track';
import { visitingFleet } from './world';
import { locomotiveShort, replenish } from './locomotive-classes';
import { announceTrain } from './timetable';
import { admitted, precedenceReason } from './dispatching';
import {
  serviceLines,
  serviceLocomotive,
  type LocomotiveAssignment,
} from './train-services';
import {
  releaseTraffic,
  entryClear,
  entryWaitReason,
  enterTraffic,
  MAX_VISITING_TRAIN_LENGTH,
} from './traffic';
import {
  advanceFreight,
  freightPhase,
  freightWaiting,
  OUTBOUND_TRACK_BLOCKED,
  transferPortal,
} from './freight-phases';
import { offstageAt } from './portals';
import { deliverPurchases } from './procurement';

export { freightLabels } from './freight-phases';
type Freight = NonNullable<GameState['freight']>;
export function automaticConsist(s: GameState, c: Consist) {
  return (
    !!c.offstage ||
    c.id === s.passenger?.consistId ||
    c.id === s.counterPassenger?.consistId ||
    THROUGH_SERVICES.some((id) => s[id]?.consistId === c.id) ||
    (!!s.freight &&
      (c.vehicleIds.includes(s.freight.locomotiveId) ||
        (s.freight.phase === 'collecting' &&
          s.freight.outboundConsistId === c.id)))
  );
}
function checkFreightRequest(s: GameState, previous: Freight | undefined) {
  if (previous && previous.phase !== 'complete')
    throw Error('Die Übergabe ist bereits angefordert.');
  if (previous && s.time < previous.availableAt)
    throw Error(
      `${locomotiveShort(s.vehicles[previous.locomotiveId])} wird in Lindenau für den nächsten Umlauf vorbereitet.`,
    );
}
function parkPreviousWagons(s: GameState, previous: Freight) {
  const old = s.consists.find((c) => c.id === previous.consistId)!;
  if (!old.offstage)
    throw Error(
      `${locomotiveShort(s.vehicles[previous.locomotiveId])} muss erst vollständig die Strecke räumen.`,
    );
  const wagons = old.vehicleIds.filter((id) => id !== previous.locomotiveId);
  if (wagons.length)
    s.consists.push({
      ...old,
      id: `lindenau-${previous.visit}`,
      vehicleIds: wagons,
      head: old.head - s.vehicles[previous.locomotiveId].length - COUPLER_GAP,
      status: 'Abgestellt · Lindenau',
    });
  s.consists = s.consists.filter((c) => c !== old);
}
function prepareLocomotive(s: GameState, assignment: LocomotiveAssignment) {
  const existing = s.vehicles[assignment.id];
  if (!existing) {
    s.vehicles[assignment.id] = serviceLocomotive(
      s.vehicles,
      serviceLines.freight,
      assignment,
    );
    return;
  }
  replenish(existing);
  existing.facing = 1;
}
function loadVisitingFleet(s: GameState, visit: number) {
  const fleet = visitingFleet(s.vehicles, visit, s.seed);
  Object.assign(s.vehicles, fleet);
  for (const v of Object.values(fleet))
    if (!loadAtNeighbour(s, v)) syncCargoVehicle(v, null);
  return Object.keys(fleet);
}
function trainLength(s: GameState, ids: string[]) {
  return ids.reduce(
    (n, id, i) => n + s.vehicles[id].length + (i ? COUPLER_GAP : 0),
    0,
  );
}
function loadedCount(s: GameState, ids: string[]) {
  return ids.filter((id) => s.vehicles[id].load > 0).length;
}
function addTransferTrain(
  s: GameState,
  locomotiveId: string,
  incomingIds: string[],
) {
  s.consists.push({
    id: 'uebergabe',
    ...offstageAt(transferPortal(s)),
    movementMode: 'train',
    vehicleIds: [locomotiveId, ...incomingIds],
    target: null,
    speed: 0,
    acceleration: 0,
    stopReason: 'destination',
    status: 'Bereit · Lindenau',
  });
}
function newFreightState(
  s: GameState,
  previous: Freight | undefined,
  visit: number,
  locomotiveId: string,
  incomingIds: string[],
): Freight {
  return {
    phase: 'scheduled',
    consistId: 'uebergabe',
    locomotiveId,
    incomingIds,
    cooldown: 0,
    waitReason: '',
    visit,
    history: previous?.history ?? [],
    enabled: previous?.enabled ?? false,
    interval: previous?.interval ?? 1800,
    nextDue: s.time,
    availableAt: s.time,
  };
}
function freightAssignment(
  s: GameState,
  previous: Freight | undefined,
  assignment: LocomotiveAssignment | undefined,
) {
  if (!previous) return assignment ?? serviceLines.freight.locomotive;
  const v = s.vehicles[previous.locomotiveId];
  return { id: v.id, model: v.model, number: v.number };
}
export function requestFreight(
  s: GameState,
  assignment?: LocomotiveAssignment,
) {
  const previous = s.freight;
  checkFreightRequest(s, previous);
  const locomotive = freightAssignment(s, previous, assignment);
  const visit = (previous?.visit ?? 0) + 1;
  if (previous) parkPreviousWagons(s, previous);
  prepareLocomotive(s, locomotive);
  const visiting = loadVisitingFleet(s, visit);
  const incomingIds = [
    ...visiting,
    ...deliverPurchases(
      s,
      visit,
      trainLength(s, [locomotive.id, ...visiting]),
      offstageAt(transferPortal(s)).head,
    ),
  ];
  addTransferTrain(s, locomotive.id, incomingIds);
  s.freight = newFreightState(s, previous, visit, locomotive.id, incomingIds);
  emit(
    s,
    `${locomotiveShort(s.vehicles[locomotive.id])} · Übergabe ${visit} angefordert: ${loadedCount(s, incomingIds)} beladene, ${incomingIds.length - loadedCount(s, incomingIds)} leere Wagen.`,
    'success',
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
function compositionReason(s: GameState, c: Consist): string | null {
  if (c.vehicleIds.some((id) => s.vehicles[id].kind === 'locomotive'))
    return 'Rangierlok abkuppeln und das Übergabegleis räumen.';
  if (c.vehicleIds.some((id) => !departureReady(s, id)))
    return 'Wagenaufträge zuerst durch Beladen oder Entladen am richtigen Anschluss abschließen.';
  if (
    consistLength(s, c) +
      s.vehicles[s.freight!.locomotiveId].length +
      COUPLER_GAP >
    MAX_VISITING_TRAIN_LENGTH
  )
    return 'Abholzug einschließlich Lok darf höchstens 200 m lang sein.';
  return null;
}
function placementReason(s: GameState, c: Consist): string | null {
  if (c.offstage) return 'Wagen müssen in der Betriebsstelle stehen.';
  const own = occupancy(s).filter((o) => o.consistId === c.id),
    edgeId = own[0]?.edgeId;
  if (
    !['g2', 'g3', 'g4'].includes(edgeId) ||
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
export function readyReason(s: GameState, c: Consist): string | null {
  if (s.freight?.phase !== 'waiting')
    return 'Die Übergabelok muss erst ihre Wagen zustellen und umsetzen.';
  if (
    c.speed !== 0 ||
    c.target !== null ||
    s.reservations.some((r) => r.consistId === c.id)
  )
    return 'Zuerst anhalten und Fahrstraße auflösen.';
  return compositionReason(s, c) ?? placementReason(s, c);
}
export function readyFreight(s: GameState, c: Consist) {
  const reason = readyReason(s, c);
  if (reason) throw Error(reason);
  const f = s.freight!;
  f.outboundConsistId = c.id;
  f.outboundIds = [...c.vehicleIds];
  f.outboundEdge = occupancy(s).find((o) => o.consistId === c.id)!.edgeId;
  f.phase = 'collecting';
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
  const reason = precedenceReason(s, 'freight');
  const side = transferPortal(s).id;
  if (reason || !entryClear(s, side) || !enterTraffic(s, c, side)) {
    freightWaiting(s, reason ?? entryWaitReason(s, side, c));
    return false;
  }
  admitted(s, 'freight');
  return true;
}
function freightCooledDown(f: Freight, dt: number) {
  f.cooldown = Math.max(0, f.cooldown - dt);
  if (f.cooldown > 1e-7) return false;
  f.cooldown = 2;
  return true;
}
function enterScheduledFreight(s: GameState, f: Freight, c: Consist) {
  if (!c.train) {
    const entry = announceTrain(s, 'freight', c, 'west', f.nextDue);
    announceByRadio(
      s,
      c,
      { service: 'freight', direction: 'west' },
      { arrival: entry.plannedArrival },
    );
  }
  const reason = precedenceReason(s, 'freight');
  const side = transferPortal(s).id;
  if (reason || !enterTraffic(s, c, side)) {
    freightWaiting(s, reason ?? entryWaitReason(s, side, c));
    return;
  }
  admitted(s, 'freight');
  f.nextDue = s.time + f.interval;
  freightPhase(s, 'requested');
}
export function tickFreight(s: GameState, dt: number) {
  const f = s.freight;
  if (!f) return;
  if (f.phase === 'complete') {
    if (f.enabled && s.time >= f.nextDue && s.time >= f.availableAt)
      requestFreight(s);
    return;
  }
  if (!freightCooledDown(f, dt)) return;
  const c = s.consists.find((c) => c.id === f.consistId)!;
  if (f.phase === 'scheduled') return enterScheduledFreight(s, f, c);
  if (c.offstage && !returnForCollection(s, f, c)) return;
  const reservation = s.reservations.find((r) => r.consistId === c.id);
  if (f.phase === 'atSignal' && reservation?.phase === 'active')
    freightPhase(s, 'arriving');
  if (!releaseTraffic(s, c)) return;
  advanceFreight(s, f, c);
}
