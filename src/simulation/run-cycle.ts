import { exitGoal, portalById, travelOf } from './portals';
import { archiveTraffic, trafficWait, releaseTraffic } from './traffic';
import { stopRemaining, prepareDeparture } from './passenger-exchange';
import { trainLabel } from './train-numbers';
import { startDirection } from './level-services';
import type { ManualTrip } from './operating-runs';
import type {
  GameState,
  Consist,
  PassengerTraffic,
  FreightTraffic,
  ThroughTraffic,
  ServiceId,
} from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { locate } from './track';
import { cooledDown } from './through-run';
import { dispatchDue, admitRun } from './run-entry';
import { serviceEntry } from './service-portals';

type Front = ReturnType<typeof locate>;
type Regular = PassengerTraffic | ThroughTraffic;
type Journey = Regular | ScheduledRun | ManualTrip | FreightTraffic;
type Exit = {
  manual?: boolean;
  precise?: boolean;
  portal: string;
  drive: (goal: ReturnType<typeof exitGoal>) => void;
  complete: () => void;
  blocked?: () => void;
};
export type Movement = {
  before?: () => void;
  after?: () => void;
  board?: () => void;
  exit?: () => Exit;
  enter?: () => void;
  outside?: () => void;
  offstage?: () => void;
  observe?: (front: Front) => void;
  signal?: () => void;
  arrival?: (front: Front) => void;
  proceed: (front: Front) => void;
};
type EntryTasks = {
  announce: () => void;
  early?: () => void;
  prepare?: () => void;
  label: () => string;
  begin: (portal: string) => void;
};
export function enterService(
  s: GameState,
  c: Consist,
  t: Regular,
  service: ServiceId,
  tasks: EntryTasks,
) {
  if (!dispatchDue(s, t, tasks.early)) return;
  tasks.announce();
  const portal = serviceEntry(s.network, service, travelOf(t.direction)).id;
  admitRun(s, c, t, {
    service,
    portal,
    label: tasks.label(),
    prepare: tasks.prepare,
    begin: () => tasks.begin(portal),
  });
}

export function readyForStep(
  s: GameState,
  t: Regular | FreightTraffic | ScheduledRun,
  dt: number,
) {
  if ('ready' in t)
    return (
      t.phase !== 'stabled' && t.phase !== 'preparing' && s.time >= t.ready
    );
  if ('dwellRemaining' in t && t.phase === 'boarding')
    t.dwellRemaining = Math.max(0, t.dwellRemaining - dt);
  return cooledDown(t, dt);
}

export function advanceCycle(
  s: GameState,
  c: Consist,
  t: Journey,
  steps: Movement,
) {
  if (t.phase === 'scheduled' || t.phase === 'inbound') return steps.enter?.();
  if (t.phase === 'outbound') return steps.outside?.();
  if (c.offstage) steps.offstage?.();
  if (c.offstage) return;
  const front = locate(s.network, c.path, c.head);
  steps.observe?.(front);
  if ('guide' in t) {
    if (c.target === null && !c.speed && !c.journey)
      proceed(s, c, t, steps, front);
    return;
  }
  const fixed = 'ready' in t;
  if (!atTarget(s, c, t, steps)) return;
  if (fixed && (c.speed || c.journey)) return;
  steps.arrival?.(front);
  if (releaseTraffic(s, c)) return proceed(s, c, t, steps, front);
  if (fixed) throw Error('Fahrstraße noch festgelegt');
}

export function completeVisit(s: GameState, t: Regular) {
  t.completedVisits++;
  t.availableAt = s.time;
  t.direction =
    t.consistId === s.counterPassenger?.consistId
      ? startDirection(s, 'passenger', true)
      : t.direction === 'westbound'
        ? 'eastbound'
        : 'westbound';
}

function atTarget(
  s: GameState,
  c: Consist,
  t: Regular | FreightTraffic | ScheduledRun,
  steps: Movement,
) {
  if ('ready' in t) return c.target === null;
  const active =
    s.reservations.find((r) => r.consistId === c.id)?.phase === 'active';
  const through = !('dwellRemaining' in t || 'incomingIds' in t);
  if (t.phase === 'atSignal' && active && (c.target !== null || !through))
    steps.signal?.();
  if (c.target !== null) {
    if (active || through) t.waitReason = '';
    return false;
  }
  return true;
}

export function moveRun(
  s: GameState,
  t: Journey,
  dt: number,
  build: (c: Consist) => Movement,
) {
  const c = s.consists.find((x) => x.id === t.consistId);
  if (!c) {
    if ('guide' in t) return;
    throw Error('Verband für Zuglauf fehlt.');
  }
  if ('ready' in t) prepareDeparture(s, c, t);
  const ready = 'guide' in t || readyForStep(s, t, dt);
  if (!ready && ('ready' in t || t.phase !== 'departing')) return;
  const steps = build(c);
  steps.before?.();
  if (!ready) return steps.after?.();
  execute(s, c, t, steps);
}

function execute(s: GameState, c: Consist, t: Journey, steps: Movement) {
  try {
    advanceCycle(s, c, t, steps);
    steps.after?.();
    if ('ready' in t && !['scheduled', 'inbound', 'outbound'].includes(t.phase))
      t.waitReason = '';
  } catch (error) {
    if (!('ready' in t)) throw error;
    trafficWait(
      s,
      t,
      trainLabel(c.train),
      error instanceof Error ? error.message : String(error),
    );
    t.ready = s.time + 2;
  }
}

function proceed(
  s: GameState,
  c: Consist,
  t: Journey,
  steps: Movement,
  front: Front,
) {
  if (
    t.phase === 'boarding' &&
    steps.board &&
    !('guide' in t || 'incomingIds' in t)
  ) {
    if (stopRemaining(s, t) > 0) return;
    steps.board();
    if ('dwellRemaining' in t) return;
  }
  if (
    t.phase === 'departing' ||
    t.phase === 'passing' ||
    t.phase === 'leaving'
  ) {
    const exit = steps.exit?.();
    if (exit) return leave(s, c, front, exit);
  }
  steps.proceed(front);
}

export function leave(s: GameState, c: Consist, front: Front, exit: Exit) {
  const portal = portalById(s.network, exit.portal);
  const goal = exitGoal(s.network, portal);
  const delta = Math.abs(front.distance - goal.distance);
  if (
    front.edgeId !== goal.edgeId ||
    (exit.precise ? delta > 0.15 : delta >= 1)
  )
    return exit.drive(goal);
  if (exit.manual && !releaseTraffic(s, c)) return;
  if (archiveTraffic(s, c, portal.id)) return exit.complete();
  exit.blocked?.();
}
