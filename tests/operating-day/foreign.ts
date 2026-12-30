import type { GameState, ShuntStep } from '../../src/shared/types';
import { applyCommand } from '../../src/simulation/engine';
import { OWN_FLEET, ownVehicle } from '../../src/simulation/prices';
import type { Player } from './player';

function asOwn(s: GameState): GameState {
  const copy = structuredClone(s);
  for (const v of Object.values(copy.vehicles))
    if (v.kind === 'wagon') v.owner = ownVehicle(v) ? 'fremd' : OWN_FLEET;
  return copy;
}

export function deliverForeign(s: GameState, p: Player): ShuntStep[] | null {
  const { locomotiveId } = p;
  const copy = asOwn(s);
  copy.shunting = [];
  applyCommand(copy, {
    type: 'dispatchShunting',
    locomotiveId,
    goal: 'deliver',
  });
  return copy.shunting[0]?.steps ?? null;
}
