import type { Consist, GameState, Leg, ShuntStep } from '../shared/types';
import { switchLabel } from '../shared/switch-labels';
import type { Goal } from './engine-guards';
import { pointAt } from './interlocking';
import { reversedCopy } from './journey-reach';
import { legRoute } from './journey-turns';
import { pointsOf } from './route-choice';
import { course } from './shunting-search';
import { locate, occupancy } from './track';

export function withFreeHandSwitches(s: GameState): GameState {
  const switches = s.network.switches.map((sw) =>
    sw.hand ? { ...sw, hand: false } : sw,
  );
  return { ...s, network: { ...s.network, switches } };
}

function firstGoal(s: GameState, step: ShuntStep): Goal | null {
  if (step.kind === 'drive') return step;
  if (step.kind !== 'couple') return null;
  const part = occupancy(s).find((p) => p.vehicleId === step.wagonIds[0]);
  return part
    ? { edgeId: part.edgeId, distance: (part.low + part.high) / 2 }
    : null;
}

function misaligned(s: GameState, legs: Leg[]) {
  const points = pointsOf(s, legs, pointAt) ?? new Map<string, string>();
  return [...points].flatMap(([id, branch]) => {
    const sw = s.network.switches.find((x) => x.id === id);
    return sw?.hand && sw.active !== branch ? [id] : [];
  });
}

type FirstMove = { turn?: Goal; switchIds: string[] };

function wrongOnWay(s: GameState, map: GameState, c: Consist, stops: Goal[]) {
  const wrong = new Set<string>();
  let train = c;
  for (const stop of stops) {
    const route = legRoute(map, train, stop);
    if (!route) break;
    const front = locate(s.network, train.path, train.head);
    for (const id of misaligned(s, route.legs.slice(front.index)))
      wrong.add(id);
    train = reversedCopy(s, { ...train, path: route.legs, head: route.end });
  }
  return [...wrong];
}

export function firstMove(
  s: GameState,
  c: Consist,
  step: ShuntStep,
): FirstMove {
  const goal = firstGoal(s, step);
  if (!goal) return { switchIds: [] };
  const plan = course(s, c, goal);
  if (plan)
    return { switchIds: wrongOnWay(s, s, plan.start, [...plan.turns, goal]) };
  const free = withFreeHandSwitches(s);
  const detour = course(free, c, goal);
  if (!detour) return { switchIds: [] };
  const [turn] = detour.turns;
  const switchIds = wrongOnWay(s, free, detour.start, [turn ?? goal]);
  return { turn, switchIds };
}

export function handSwitchReason(s: GameState, switchIds: string[]) {
  const names = switchIds.map((id) => switchLabel(s.network, id));
  return `Handweichen umstellen: ${names.join(', ')}.`;
}
