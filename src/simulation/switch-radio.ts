import { switchLabel } from '../shared/switch-labels';
import type { Consist, GameState, Switch } from '../shared/types';
import { emit } from './engine-events';
import { handSwitchError, pointAt } from './interlocking';
import { locate, routeTo } from './track';
import { driverCall, radio, voiced } from './radio';

type Goal = { edgeId: string; distance: number };
type Blocking = { sw: Switch; branch: string };

export const UNREACHABLE = 'Ziel in dieser Fahrtrichtung nicht erreichbar.';

const MANUAL_WAIT =
  'Wartet auf passenden Fahrweg · Weichen stellen oder Fahrstraße vorbereiten.';

function routePoints(s: GameState, c: Consist, goal: Goal) {
  const front = locate(s.network, c.path, c.head);
  const route = routeTo(s.network, front, goal.edgeId, goal.distance, 'all');
  const legs = route?.legs ?? [];
  return legs.slice(1).flatMap((leg, i) => pointAt(s, legs[i], leg) ?? []);
}

export function blockingSwitch(
  s: GameState,
  c: Consist,
  goal: Goal,
  handOnly: boolean,
): Blocking | null {
  for (const { id, branch } of routePoints(s, c, goal)) {
    const sw = s.network.switches.find((x) => x.id === id)!;
    if (sw.active !== branch && (!handOnly || sw.hand)) return { sw, branch };
  }
  return null;
}

function report(s: GameState, c: Consist, status: string, found: Blocking) {
  const position =
    found.branch === found.sw.branches[1] ? 'branch' : 'straight';
  radio(
    s,
    voiced(driverCall(s, c), 'switch-wrong', {
      switch: switchLabel(s.network, found.sw.id),
      position,
    }),
    status,
    'warning',
  );
}

function settle(
  s: GameState,
  c: Consist,
  status: string,
  found: Blocking | null,
) {
  if (c.status === status) return;
  c.status = status;
  if (found) report(s, c, status, found);
  else emit(s, status);
}

export function waitForPoints(s: GameState, c: Consist, goal: Goal) {
  const found = blockingSwitch(s, c, goal, false);
  const status = found
    ? `Wartet auf passenden Fahrweg · Weiche ${switchLabel(s.network, found.sw.id)} stellen.`
    : MANUAL_WAIT;
  settle(s, c, status, found);
}

export function waitAfterError(
  s: GameState,
  c: Consist,
  goal: Goal,
  error: string,
) {
  const hand =
    s.interlockingMode === 'automatic'
      ? blockingSwitch(s, c, goal, true)
      : null;
  const found = hand && error === handSwitchError(hand.sw.id) ? hand : null;
  settle(s, c, `Wartet: ${error}`, found);
}

export function reportRefusedPoints(
  s: GameState,
  c: Consist,
  goal: Goal | null,
  error: string,
) {
  if (!goal) return;
  const found = blockingSwitch(s, c, goal, s.interlockingMode === 'automatic');
  if (found && [UNREACHABLE, handSwitchError(found.sw.id)].includes(error))
    report(s, c, error, found);
}
