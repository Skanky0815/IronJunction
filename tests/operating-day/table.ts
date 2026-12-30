import type { GameState, ShuntStep } from '../../src/shared/types';
import type { ServiceStep } from '../../src/shared/shunting-types';
import { tablePlan } from '../../src/simulation/level-depot';
import { consistLength, locate } from '../../src/simulation/track';
import { wayAround } from './escape';
import { command, ownConsist, type Player } from './player';

type Move = ShuntStep[] | 'turning' | null;

function turnTo(s: GameState, stall: number): Move {
  command(s, { type: 'turnTable', stall });
  return 'turning';
}

function ontoTable(s: GameState, p: Player, inbound: boolean): Move {
  const plan = tablePlan(s.network);
  const c = ownConsist(s, p);
  const half = consistLength(s, c) / 2;
  const distance = plan.radius + (inbound ? half : -half);
  return wayAround(s, c, { edgeId: plan.edge, distance }, 'Drehscheibe');
}

export function useTable(
  s: GameState,
  p: Player,
  steps: ServiceStep[],
  siteEdge: string | null,
): Move {
  const { turntable } = s;
  if (!turntable) return null;
  if (turntable.angle !== turntable.target) return 'turning';
  const plan = tablePlan(s.network);
  const c = ownConsist(s, p);
  const at = locate(s.network, c.path, c.head).edgeId;
  const stand = plan.bays.find((b) => b.track === (siteEdge ?? at));
  const entry = plan.bays.find((b) => b.angle === 0)!;
  const inside = plan.bays.find((b) => b.track === at);
  if (at === siteEdge) return steps;
  if (at === plan.edge) {
    const goal = siteEdge ? stand! : entry;
    if (turntable.angle !== goal.angle) return turnTo(s, goal.stall);
    return siteEdge ? steps : null;
  }
  if (inside) {
    if (turntable.angle !== inside.angle) return turnTo(s, inside.stall);
    return ontoTable(s, p, false);
  }
  if (!siteEdge || !stand) return null;
  if (turntable.angle !== entry.angle) return turnTo(s, entry.stall);
  return ontoTable(s, p, true);
}
