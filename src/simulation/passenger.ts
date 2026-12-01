import type { GameState } from '../shared/types';
import { emit } from './engine';
import { passengerFleet } from './world';
import { locate } from './track';
import {
  approachSignal,
  archiveTraffic,
  dispatchTraffic,
  enterTraffic,
  releaseTraffic,
  trafficWait,
  TRAFFIC_TURNAROUND,
} from './traffic';

export const PASSENGER_DWELL = 60;
export const passengerLabels = {
  scheduled: 'Personenzug wartet auf die nächste Fahrt',
  approaching: 'T 11 fährt bis zum Einfahrsignal',
  atSignal: 'T 11 wartet auf Einfahrt',
  arriving: 'Personenzug fährt zum Bahnsteig',
  boarding: 'Fahrgastwechsel am Bahnsteig',
  departing: 'Personenzug fährt ab',
};
export function configurePassenger(
  s: GameState,
  enabled: boolean,
  interval: number,
) {
  if (!Number.isInteger(interval) || interval < 60 || interval > 7200)
    throw Error('Ungültiger Personenzugtakt.');
  if (!s.passenger) {
    Object.assign(s.vehicles, passengerFleet(s.vehicles, s.seed));
    s.consists.push({
      id: 'personenzug',
      offstage: 'east',
      movementMode: 'train',
      vehicleIds: [
        't11-01',
        'personenwagen-1',
        'personenwagen-2',
        'personenwagen-3',
      ],
      path: [{ edgeId: 'approachEast', direction: -1 }],
      head: 130,
      target: null,
      speed: 0,
      acceleration: 0,
      stopReason: 'destination',
      status: 'Bereit · Lindenau',
    });
    s.passenger = {
      enabled,
      interval,
      nextDue: s.time,
      availableAt: s.time,
      visit: 0,
      completedVisits: 0,
      stops: 0,
      direction: 'westbound',
      phase: 'scheduled',
      consistId: 'personenzug',
      dwellRemaining: 0,
      cooldown: 0,
      waitReason: '',
    };
  } else {
    s.passenger.enabled = enabled;
    s.passenger.interval = interval;
    s.passenger.nextDue = s.time + interval;
  }
  emit(
    s,
    enabled
      ? `T 11 mit drei Personenwagen: Takt ${interval / 60} Betriebsminuten.`
      : 'Weitere Personenzugfahrten ausgesetzt; die laufende Fahrt wird beendet.',
  );
}
export function tickPassenger(s: GameState, dt: number) {
  const p = s.passenger;
  if (!p) return;
  const c = s.consists.find((c) => c.id === p.consistId)!;
  if (p.phase === 'boarding')
    p.dwellRemaining = Math.max(0, p.dwellRemaining - dt);
  p.cooldown = Math.max(0, p.cooldown - dt);
  if (p.cooldown > 1e-7) return;
  p.cooldown = 2;
  const setPhase = (phase: typeof p.phase) => {
    p.phase = phase;
    p.waitReason = '';
    emit(s, passengerLabels[phase]);
  };
  if (p.phase === 'scheduled') {
    if (!p.enabled || s.time < p.nextDue || s.time < p.availableAt) return;
    const side = p.direction === 'westbound' ? 'east' : 'west';
    if (!enterTraffic(s, c, side)) {
      trafficWait(
        s,
        p,
        'Personenzug',
        `${side === 'east' ? 'Östliche' : 'Westliche'} Strecke ist noch belegt oder reserviert.`,
      );
      return;
    }
    c.vehicleIds = [
      't11-01',
      'personenwagen-1',
      'personenwagen-2',
      'personenwagen-3',
    ];
    s.vehicles['t11-01'].fuel = 2500;
    s.vehicles['t11-01'].water = 7400;
    for (const id of c.vehicleIds)
      s.vehicles[id].destination =
        p.direction === 'westbound' ? 'Westhafen' : 'Lindenau';
    p.visit++;
    p.nextDue = s.time + p.interval;
    setPhase('approaching');
    approachSignal(s, c, p, 'Personenzug', side === 'east' ? 'N' : 'V');
    return;
  }
  const r = s.reservations.find((r) => r.consistId === c.id);
  if (p.phase === 'atSignal' && r?.phase === 'active') setPhase('arriving');
  if (c.target !== null) return;
  const front = locate(s.network, c.path, c.head);
  if (
    p.phase === 'arriving' &&
    front.edgeId === 'g1' &&
    Math.abs(front.distance - (p.direction === 'westbound' ? 260 : 360)) < 0.1
  ) {
    p.stops++;
    p.dwellRemaining = PASSENGER_DWELL;
    setPhase('boarding');
    c.status = 'Fahrgastwechsel';
  }
  if (!releaseTraffic(s, c)) return;
  if (p.phase === 'approaching') {
    const signal = s.network.signals.find(
      (sig) => sig.id === (p.direction === 'westbound' ? 'N' : 'V'),
    )!;
    const before = signal.position.distance - signal.position.direction * 5;
    if (
      front.edgeId !== signal.position.edgeId ||
      Math.abs(front.distance - before) > 0.1
    ) {
      approachSignal(s, c, p, 'Personenzug', signal.id);
      return;
    }
    setPhase('atSignal');
  } else if (p.phase === 'atSignal') {
    dispatchTraffic(
      s,
      c,
      p,
      'Personenzug',
      'g1',
      p.direction === 'westbound' ? 260 : 360,
      'train',
    );
    if (
      c.target !== null &&
      s.reservations.find((r) => r.consistId === c.id)?.phase === 'active'
    )
      setPhase('arriving');
  } else if (p.phase === 'boarding') {
    if (p.dwellRemaining > 0) return;
    setPhase('departing');
    c.status = 'Abfahrbereit';
  } else if (p.phase === 'departing') {
    const side = p.direction === 'westbound' ? 'west' : 'east',
      edgeId = side === 'west' ? 'lead' : 'approachEast';
    if (
      front.edgeId === edgeId &&
      front.distance >= s.network.edges[edgeId].geometry.length - 11
    ) {
      if (!archiveTraffic(s, c, side)) {
        trafficWait(
          s,
          p,
          'Personenzug',
          'Personenzug muss die Streckengrenze vollständig räumen.',
        );
        return;
      }
      p.completedVisits++;
      p.availableAt = s.time + TRAFFIC_TURNAROUND;
      p.direction = p.direction === 'westbound' ? 'eastbound' : 'westbound';
      setPhase('scheduled');
      c.status = 'Außerhalb · nächste Personenzugfahrt';
    } else
      dispatchTraffic(
        s,
        c,
        p,
        'Personenzug',
        edgeId,
        s.network.edges[edgeId].geometry.length - 10,
        'train',
      );
  }
}
