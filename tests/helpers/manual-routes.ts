import { routeLevers } from '../../src/simulation/route-levers';
import type { GameState } from '../../src/shared/types';
import { applyCommand } from '../../src/simulation/engine';
import { detectRoute } from '../../src/simulation/detected-routes';

function flips(ids: string[]) {
  const combos: string[][] = [[]];
  for (let a = 0; a < ids.length; a++) {
    combos.push([ids[a]]);
    for (let b = a + 1; b < ids.length; b++) {
      combos.push([ids[a], ids[b]]);
      for (let d = b + 1; d < ids.length; d++)
        combos.push([ids[a], ids[b], ids[d]]);
    }
  }
  return combos;
}

function trial(s: GameState): GameState {
  const switches = s.network.switches.map((sw) => ({ ...sw }));
  return { ...s, events: [], network: { ...s.network, switches } };
}

export function releaseUsed(s: GameState) {
  for (const p of s.preparedRoutes.filter((p) => p.usedBy)) {
    for (const signal of routeLevers(s, p))
      if (signal.enabled)
        applyCommand(s, {
          type: 'signal',
          signalId: signal.id,
          enabled: false,
        });
    applyCommand(s, { type: 'releasePreparedRoute', routeId: p.id });
  }
}

export function setRoute(s: GameState, signalId: string, edgeId?: string) {
  releaseUsed(s);
  for (const combo of flips(s.network.switches.map((sw) => sw.id))) {
    const t = trial(s);
    for (const id of combo) applyCommand(t, { type: 'switch', switchId: id });
    const found = detectRoute(t, signalId);
    if (!found || (edgeId && found.edgeId !== edgeId)) continue;
    for (const id of combo) applyCommand(s, { type: 'switch', switchId: id });
    for (const { switchId, branch } of found.reservation.flankSwitches)
      if (
        s.network.switches.find((sw) => sw.id === switchId)!.active !== branch
      )
        applyCommand(s, { type: 'switch', switchId });
    applyCommand(s, { type: 'lockDetectedRoute', signalId });
    applyCommand(s, { type: 'signal', signalId, enabled: true });
    return true;
  }
  return false;
}
