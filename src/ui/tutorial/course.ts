import { lessonEngine, lessonPlan } from './steps';
import { loadingTarget } from './loading-targets';
import { visibleRadioEvents } from '../radio/radio-filter-store';
import type { GameState } from '../../shared/types';
import { inZone } from '../../simulation/cargo';
import type { LessonAction } from '../../levels/tutorial';
import { consistLength } from '../../simulation/track';
import { shuntingOrder } from '../../simulation/shunting-plan';
import {
  busy,
  couple,
  dispatch,
  drive,
  front,
  locomotive,
  interlocking,
  mode,
  release,
  route,
  signal,
  split,
  turnout,
  type ShuntDrive,
  type Step,
} from './steps';

function marker(s: GameState, id: string) {
  const point = s.network.stopMarkers.find((x) => x.id === id)?.position;
  if (!point) throw Error('Fehlendes Ziel im Lehrgang: ' + id);
  return point;
}
function pull(s: GameState, label: string, text: string) {
  const { limit, direction } = lessonPlan(s);
  const { edgeId, distance } = marker(s, limit.marker);
  const clearance = s.network.turnouts.find(
    (t) => t.switchId === limit.turnout,
  )!.clearance[edgeId];
  return drive(
    label,
    text,
    edgeId,
    distance - direction * limit.offset,
    (s, c) => {
      const p = front(s, c);
      const room =
        direction === -1
          ? s.network.edges[edgeId].geometry.length - p.distance
          : p.distance;
      return (
        p.direction === direction &&
        (p.distance - distance) * direction <= 0 &&
        room > consistLength(s, c) + clearance
      );
    },
  );
}
function waypoints(s: GameState) {
  const { limit, loop, direction } = lessonPlan(s);
  const ra = marker(s, limit.marker);
  const shunting: [ShuntDrive, ShuntDrive] = [
    {
      kind: 'drive',
      edgeId: loop.edge,
      distance: s.network.edges[loop.edge].geometry.length / 2,
      label: loop.label,
    },
    {
      kind: 'drive',
      edgeId: ra.edgeId,
      distance: ra.distance - direction * limit.offset,
      label: limit.label,
    },
  ];
  return shunting;
}
function around(s: GameState, label: string, text: string): Step {
  const { loop } = lessonPlan(s);
  const shunting = waypoints(s);
  const pullOut = pull(s, label, text);
  return {
    label,
    text,
    shunting,
    done: (state, c) => {
      const order = shuntingOrder(state, lessonEngine(state));
      return (
        order?.status === 'done' &&
        order.steps[0]?.kind === 'drive' &&
        order.steps[0].edgeId === loop.edge &&
        pullOut.done(state, c)
      );
    },
  };
}
function trackStep(
  s: GameState,
  a: Extract<LessonAction, { edge: string }>,
): Step {
  const { label, text } = a;
  switch (a.kind) {
    case 'drive':
      return drive(
        label,
        text,
        a.edge,
        a.distance,
        a.check === 'occupied'
          ? (_, c) => c.stopReason === 'occupied'
          : a.check === 'clear'
            ? (s, c) => front(s, c).distance > consistLength(s, c) + 3
            : undefined,
      );
    case 'loading': {
      const goal = loadingTarget(s, a);
      return drive(label, text, goal.edgeId, goal.distance, (s) => {
        const orders = s.orders.filter((o) => o.site === a.site);
        return orders.length > 0 && orders.every((o) => inZone(s, o));
      });
    }
  }
}
function movement(
  s: GameState,
  a: Extract<
    LessonAction,
    { edge: string } | { kind: 'marker' | 'pull' | 'around' }
  >,
): Step {
  const { label, text } = a;
  switch (a.kind) {
    case 'drive':
    case 'loading':
      return trackStep(s, a);
    case 'marker': {
      const point = marker(s, a.id);
      return drive(label, text, point.edgeId, point.distance);
    }
    case 'around':
      return around(s, label, text);
    case 'pull':
      return pull(s, label, text);
  }
}
function departure(
  s: GameState,
  a: Extract<LessonAction, { kind: 'reverse' | 'leave' | 'forward' }>,
): Step {
  const { direction, portal } = lessonPlan(s);
  const { label, text } = a;
  if (a.kind === 'reverse')
    return {
      label,
      text,
      command: (_, c) => ({ type: 'reverse', consistId: c.id }),
      done: (s, c) => front(s, c).direction === direction,
    };
  if (a.kind === 'leave')
    return { label, text, done: (_, c) => c.offstage === portal };
  return {
    label,
    text,
    command: (_, c) => ({
      type: 'forwardBlock',
      lineId: portal,
      consistId: c.id,
    }),
    done: (s) =>
      !s.lineBlocks.some(
        (l) =>
          l.id === portal && ['sent', 'outgoing'].includes(l.block?.kind ?? ''),
      ),
  };
}
function basic(
  a: Extract<
    LessonAction,
    { kind: 'visit' | 'mode' | 'interlocking' | 'turnout' | 'split' | 'couple' }
  >,
): Step {
  switch (a.kind) {
    case 'visit':
      return {
        visit: a.target,
        label: a.label,
        text: a.text,
        done: (s) => a.target === 'radio' && !visibleRadioEvents(s).length,
      };
    case 'mode':
      return mode(a.mode, a.text);
    case 'interlocking':
      return interlocking(a.mode);
    case 'turnout':
      return turnout(a.id, a.branch, a.label, a.text);
    case 'split':
      return split(a.after, a.remaining, a.text);
    case 'couple':
      return couple(a.count, a.text);
  }
}
function action(s: GameState, a: LessonAction): Step | Step[] {
  const plan = lessonPlan(s);
  switch (a.kind) {
    case 'visit':
    case 'mode':
    case 'interlocking':
    case 'turnout':
    case 'split':
    case 'couple':
      return basic(a);
    case 'dispatch':
      return dispatch(plan.portal, a.offer, a.permission);
    case 'route':
      return route(plan.signal, a.text, plan.exit);
    case 'signal':
      return signal(plan.signal, a.text, plan.portal);
    case 'release':
      return release(plan.signal, a.text);
    case 'reverse':
    case 'leave':
    case 'forward':
      return departure(s, a);
    default:
      return movement(s, a);
  }
}
export function course(s: GameState) {
  return lessonPlan(s).chapters.flatMap(({ title, steps }, i) => {
    const lessons = steps.flatMap((a) => action(s, a));
    return lessons.map((step, j) => ({
      ...step,
      chapter: title,
      number: i + 1,
      part: j + 1,
      total: lessons.length,
    }));
  });
}
export function progress(s: GameState, steps: Step[], index: number) {
  const c = locomotive(s);
  if (busy(s, c)) {
    if (
      steps[index]?.departureSignal &&
      c.journey?.edgeId === lessonPlan(s).exit
    )
      return index + 1;
    return index;
  }
  while (steps[index]?.done(s, c)) index++;
  return index;
}
