import { orderFor, syncCargoVehicle } from './cargo';
import type { Consist, GameState } from '../shared/types';
import { emit } from './engine';
import { consistLength, locate, occupancy, COUPLER_GAP } from './track';
import { visitingFleet } from './world';
import { stopBoard } from './stop-markers';
import {
  trafficQuiet as quiet,
  trafficWait,
  releaseTraffic,
  dispatchTraffic,
  approachSignal,
  entryClear,
  enterTraffic,
  archiveTraffic,
  TRAFFIC_TURNAROUND,
  MAX_VISITING_TRAIN_LENGTH,
} from './traffic';

export const freightLabels = {
  scheduled: 'Nächste Übergabe wartet auf die Strecke',
  requested: 'G 8.1 ist angefordert',
  approaching: 'Übergabezug fährt bis zum Einfahrsignal',
  atSignal: 'G 8.1 wartet am Einfahrsignal',
  arriving: 'Übergabezug fährt ein',
  clearingWest: 'G 8.1 räumt den Westkopf',
  returnEast: 'G 8.1 setzt über Gleis 1 um',
  waiting: 'Wagen zugestellt · wartet auf fertigen Zug',
  collecting: 'G 8.1 holt den Zug ab',
  departing: 'Güterzug fährt nach Lindenau',
  complete: 'Übergabe abgeschlossen',
};
// G 8.1 delivers at the westbound stop board of Gl4 and leaves at the line
// end towards Lindenau (#22).
function deliveryStop(s: GameState) {
  return stopBoard(s.network, 'g4', -1, ['stop'])!.position.distance;
}
function lineEndEast(s: GameState) {
  return stopBoard(s.network, 'approachEast', 1, ['stop'])!.position.distance;
}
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
export function requestFreight(s: GameState) {
  const previous = s.freight;
  if (previous && previous.phase !== 'complete')
    throw Error('Die Übergabe ist bereits angefordert.');
  if (previous && s.time < previous.availableAt)
    throw Error('G 8.1 wird in Lindenau für den nächsten Umlauf vorbereitet.');
  const visit = (previous?.visit ?? 0) + 1;
  if (previous) {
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
  const incomingIds = Object.keys(fleet).filter((id) => id !== 'g8-01');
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
  s.freight = {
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
export function readyReason(s: GameState, c: Consist): string | null {
  if (s.freight?.phase !== 'waiting')
    return 'G 8.1 muss erst ihre Wagen zustellen und umsetzen.';
  if (
    c.speed !== 0 ||
    c.target !== null ||
    s.reservations.some((r) => r.consistId === c.id)
  )
    return 'Zuerst anhalten und Fahrstraße auflösen.';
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
function waiting(s: GameState, message: string) {
  trafficWait(s, s.freight!, 'Übergabezug', message);
}
function phase(s: GameState, p: NonNullable<GameState['freight']>['phase']) {
  s.freight!.phase = p;
  s.freight!.waitReason = '';
  emit(
    s,
    freightLabels[p],
    p === 'waiting' || p === 'complete' ? 'success' : 'info',
  );
}
function dispatch(
  s: GameState,
  c: Consist,
  edgeId: string,
  distance: number,
  mode: 'train' | 'shunt',
  yard: string,
) {
  void yard;
  dispatchTraffic(s, c, s.freight!, 'Übergabezug', edgeId, distance, mode);
}

export function tickFreight(s: GameState, dt: number) {
  const f = s.freight;
  if (!f) return;
  if (f.phase === 'complete') {
    if (f.enabled && s.time >= f.nextDue && s.time >= f.availableAt)
      requestFreight(s);
    return;
  }
  f.cooldown = Math.max(0, f.cooldown - dt);
  if (f.cooldown > 1e-7) return;
  f.cooldown = 2;
  const c = s.consists.find((c) => c.id === f.consistId)!;
  if (f.phase === 'scheduled') {
    if (!enterTraffic(s, c, 'east')) {
      waiting(s, 'Östliche Strecke ist noch belegt oder reserviert.');
      return;
    }
    f.nextDue = s.time + f.interval;
    phase(s, 'requested');
    return;
  }
  if (c.offstage) {
    if (f.phase !== 'collecting') return;
    if (
      occupancy(s).some(
        (o) =>
          o.edgeId === f.outboundEdge && o.consistId !== f.outboundConsistId,
      )
    ) {
      waiting(
        s,
        'Übergabegleis noch durch einen anderen Verband belegt. Rangierlok zuerst aus dem Gleis fahren.',
      );
      return;
    }
    if (!entryClear(s, 'east') || !enterTraffic(s, c, 'east')) {
      waiting(s, 'Östliche Strecke ist noch belegt oder reserviert.');
      return;
    }
  }
  const reservation = s.reservations.find((r) => r.consistId === c.id);
  if (f.phase === 'atSignal' && reservation?.phase === 'active')
    phase(s, 'arriving');
  if (!releaseTraffic(s, c)) return;
  const p = locate(s.network, c.path, c.head);
  if (f.phase === 'requested') {
    if (approachSignal(s, c, f, 'Übergabezug', 'N')) phase(s, 'approaching');
  } else if (f.phase === 'approaching') {
    phase(s, 'atSignal');
  } else if (f.phase === 'atSignal') {
    dispatch(s, c, 'g4', deliveryStop(s), 'train', 'g4');
    if (
      c.target !== null &&
      s.reservations.find((r) => r.consistId === c.id)?.phase === 'active'
    )
      phase(s, 'arriving');
  } else if (f.phase === 'arriving') {
    if (p.edgeId !== 'g4' || Math.abs(p.distance - deliveryStop(s)) > 0.1) {
      waiting(s, 'Einfahrt wurde angehalten. Fahrweg prüfen.');
      return;
    }
    quiet(s, { type: 'split', consistId: c.id, after: 1 });
    phase(s, 'clearingWest');
  } else if (f.phase === 'clearingWest') {
    if (p.edgeId === 'west' && Math.abs(p.distance - 80) < 0.1) {
      quiet(s, { type: 'reverse', consistId: c.id });
      phase(s, 'returnEast');
    } else dispatch(s, c, 'west', 80, 'shunt', 'g4');
  } else if (f.phase === 'returnEast') {
    if (p.edgeId === 'approachEast' && p.distance >= lineEndEast(s) - 1) {
      if (!archiveTraffic(s, c, 'east')) {
        waiting(s, 'Lok muss die östliche Streckengrenze vollständig räumen.');
        return;
      }
      phase(s, 'waiting');
      c.status = 'Wartet · Lindenau';
    } else dispatch(s, c, 'approachEast', lineEndEast(s), 'train', 'main');
  } else if (f.phase === 'collecting') {
    if (
      occupancy(s).some(
        (o) =>
          o.edgeId === f.outboundEdge &&
          o.consistId !== c.id &&
          o.consistId !== f.outboundConsistId,
      )
    ) {
      waiting(
        s,
        'Übergabegleis noch durch einen anderen Verband belegt. Rangierlok zuerst aus dem Gleis fahren.',
      );
      return;
    }
    if (p.edgeId === 'approachEast' && p.direction === 1)
      quiet(s, { type: 'reverse', consistId: c.id });
    if (c.stopReason === 'occupied' && p.edgeId === f.outboundEdge) {
      const error = quiet(s, { type: 'couple', consistId: c.id });
      if (error) {
        waiting(s, error);
        return;
      }
      if (!f.outboundIds!.every((id) => c.vehicleIds.includes(id))) {
        waiting(s, 'Der gemeldete Wagenzug wurde verändert.');
        return;
      }
      quiet(s, { type: 'reverse', consistId: c.id });
      phase(s, 'departing');
    } else dispatch(s, c, f.outboundEdge!, 20, 'shunt', f.outboundEdge!);
  } else if (f.phase === 'departing') {
    if (p.edgeId === 'approachEast' && p.distance >= lineEndEast(s) - 1) {
      if (!archiveTraffic(s, c, 'east')) {
        waiting(s, 'Zug muss die östliche Streckengrenze vollständig räumen.');
        return;
      }
      phase(s, 'complete');
      f.history.push({
        visit: f.visit,
        incomingIds: [...f.incomingIds],
        outboundIds: [...f.outboundIds!],
        departedAt: s.time,
      });
      f.availableAt = s.time + TRAFFIC_TURNAROUND;
      c.status = 'Abgefahren · Lindenau';
      for (const order of s.orders.filter((o) =>
        f.outboundIds?.includes(o.vehicleId),
      )) {
        order.phase = 'collected';
        syncCargoVehicle(s.vehicles[order.vehicleId], order);
      }
    } else
      dispatch(s, c, 'approachEast', lineEndEast(s), 'train', f.outboundEdge!);
  }
}
