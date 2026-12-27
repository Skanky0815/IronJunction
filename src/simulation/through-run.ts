import { LINE_SLOTS } from '../levels/network/line-slots';
import { SERVICE_NAMES, THROUGH_SERVICES } from './train-services';
import { serviceLines } from '../levels/network/service-lines';
import type {
  GameState,
  ThroughPhase,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { emit } from './engine-events';
import { trainLabel } from './train-numbers';
import type { locate } from './track';

export const throughLabels: Record<ThroughPhase, string> = {
  scheduled: 'Wartet auf die nächste Fahrt',
  approaching: 'Fährt auf das Einfahrsignal zu',
  atSignal: 'Wartet vor dem Einfahrsignal',
  passing: 'Durchfahrt ohne Halt',
  entering: 'Fährt ins Überholgleis',
  overtaking: 'Wartet im Überholgleis auf Überholung',
  leaving: 'Fährt aus dem Überholgleis aus',
  arriving: 'Fährt zum Bahnsteig',
  boarding: 'Hält am Bahnsteig',
  departing: 'Fährt vom Bahnsteig ab',
};
export const throughNames: Record<ThroughServiceId, string> = SERVICE_NAMES;
export const FIRST_RUN = {
  express: LINE_SLOTS.express.startDelay,
  rapid: LINE_SLOTS.rapid.startDelay,
  goods: 0,
};
export const THROUGH_CONSISTS = Object.fromEntries(
  THROUGH_SERVICES.map((id) => [id, serviceLines[id].consistId]),
) as Record<ThroughServiceId, string>;
export type Front = ReturnType<typeof locate>;
export type Run = {
  s: GameState;
  service: ThroughServiceId;
  t: ThroughTraffic;
};

export function consistOf(s: GameState, t: ThroughTraffic) {
  return s.consists.find((c) => c.id === t.consistId)!;
}

export function who({ s, service, t }: Run) {
  return trainLabel(consistOf(s, t).train) || throughNames[service];
}

export function setPhase(run: Run, phase: ThroughPhase) {
  run.t.phase = phase;
  run.t.waitReason = '';
  if (phase !== 'scheduled')
    emit(run.s, `${who(run)}: ${throughLabels[phase]}`);
}

export const DISPATCH_INTERVAL = 2;
export function cooledDown(t: { cooldown: number }, dt: number) {
  t.cooldown = Math.max(0, t.cooldown - dt);
  if (t.cooldown > 1e-7) return false;
  t.cooldown = DISPATCH_INTERVAL;
  return true;
}

export function at(front: Front, target: { edgeId: string; distance: number }) {
  return (
    front.edgeId === target.edgeId &&
    Math.abs(front.distance - target.distance) < 1
  );
}
