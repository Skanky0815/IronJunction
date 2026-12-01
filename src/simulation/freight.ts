import { orderFor, syncCargoVehicle } from './cargo';
import type { Consist, GameState } from '../shared/types';
import { emit } from './engine-events';
import { consistLength, occupancy, COUPLER_GAP } from './track';
import { visitingFleet } from './world';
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
} from './freight-phases';

export { freightLabels } from './freight-phases';
type Freight = NonNullable<GameState['freight']>;
export function automaticConsist(s: GameState, c: Consist) {
  return (
    !!c.offstage ||
    c.id === s.passenger?.consistId ||
    (!!s.freight &&
      (c.vehicleIds.includes('g8-01') ||
        (s.freight.phase === 'collecting' &&
          s.freight.outboundConsistId === c.id)))
  );
}
function checkFreightRequest(s: GameState, previous: Freight | undefined) {
  if (previous && previous.phase !== 'complete')
    throw Error('Die Übergabe ist bereits angefordert.');
  if (previous && s.time < previous.availableAt)
    throw Error('G 8.1 wird in Lindenau für den nächsten Umlauf vorbereitet.');
}
function parkPreviousWagons(s: GameState, previous: Freight) {
  const old = s.consists.find((c) => c.id === previous.consistId)!;
  if (!old.offstage)
    throw Error('G 8.1 muss erst vollständig die Strecke räumen.');
  const wagons = old.vehicleIds.filter((id) => id !== 'g8-01');
  if (wagons.length)
    s.consists.push({
      ...old,
      id: `lindenau-${previous.visit}`,
      vehicleIds: wagons,
      head: old.head - s.vehicles['g8-01'].length - COUPLER_GAP,
      status: 'Abgestellt · Lindenau',
    });
  s.consists = s.consists.filter((c) => c !== old);
}
function loadVisitingFleet(s: GameState, visit: number) {
  const fleet = visitingFleet(s.vehicles, visit, s.seed);
  if (s.vehicles['g8-01'])
    fleet['g8-01'] = {
      ...s.vehicles['g8-01'],
      fuel: 7000,
      water: 16500,
      facing: 1,
    };
  Object.assign(s.vehicles, fleet);
  for (const v of Object.values(fleet).filter((v) => v.kind === 'wagon')) {
    const order = orderFor(v);
    s.orders.push(order);
    syncCargoVehicle(v, order);
  }
  return Object.keys(fleet).filter((id) => id !== 'g8-01');
}
function addTransferTrain(s: GameState, incomingIds: string[]) {
  s.consists.push({
    id: 'uebergabe',
    offstage: 'east',
    movementMode: 'train',
    vehicleIds: ['g8-01', ...incomingIds],
    path: [{ edgeId: 'approachEast', direction: -1 }],
    head: 130,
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
  incomingIds: string[],
): Freight {
  return {
    phase: 'scheduled',
    consistId: 'uebergabe',
    incomingIds,
    cooldown: 0,
    waitReason: '',
    visit,
    history: previous?.history ?? [],
    enabled: previous?.enabled ?? true,
    interval: previous?.interval ?? 1800,
    nextDue: s.time,
    availableAt: s.time,
  };
}
export function requestFreight(s: GameState) {
  const previous = s.freight;
  checkFreightRequest(s, previous);
  const visit = (previous?.visit ?? 0) + 1;
  if (previous) parkPreviousWagons(s, previous);
  const incomingIds = loadVisitingFleet(s, visit);
  addTransferTrain(s, incomingIds);
  s.freight = newFreightState(s, previous, visit, incomingIds);
  emit(
    s,
    `G 8.1 · Übergabe ${visit} mit sechs neuen Wagenaufträgen angefordert.`,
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
  if (
    c.vehicleIds.some(
      (id) => !s.orders.some((o) => o.vehicleId === id && o.phase === 'ready'),
    )
  )
    return 'Wagenaufträge zuerst durch Beladen oder Entladen am richtigen Anschluss abschließen.';
  if (
    consistLength(s, c) + s.vehicles['g8-01'].length + COUPLER_GAP >
    MAX_VISITING_TRAIN_LENGTH
  )
    return 'Abholzug einschließlich G 8.1 darf höchstens 200 m lang sein.';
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
    return 'G 8.1 muss erst ihre Wagen zustellen und umsetzen.';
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
    `Fertiger Wagenzug auf ${s.network.edges[f.outboundEdge].name} an G 8.1 gemeldet.`,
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
  if (!entryClear(s, 'east') || !enterTraffic(s, c, 'east')) {
    freightWaiting(s, entryWaitReason(s, 'east'));
    return false;
  }
  return true;
}
function freightCooledDown(f: Freight, dt: number) {
  f.cooldown = Math.max(0, f.cooldown - dt);
  if (f.cooldown > 1e-7) return false;
  f.cooldown = 2;
  return true;
}
function enterScheduledFreight(s: GameState, f: Freight, c: Consist) {
  if (!enterTraffic(s, c, 'east')) {
    freightWaiting(s, entryWaitReason(s, 'east'));
    return;
  }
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
