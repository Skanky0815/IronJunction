import type { Command, GameState, ShuntStep } from '../../shared/types';
import type { MapPick, PointerAction } from '../../rendering/world-view-types';
import { serviceCommand, serviceStep } from '../../simulation/shunting-service';
import { cargoStep } from '../../simulation/station-loading';
import { pickStep } from './shunting-options';
import { withCargoHint } from './pick-action';

function routeLoco(state: GameState, consistId: string | undefined) {
  const c = state.consists.find((c) => c.id === consistId);
  const loco = c?.vehicleIds.find(
    (id) => state.vehicles[id].kind === 'locomotive',
  );
  return c && loco ? { c, loco } : null;
}

function routeStep(
  state: GameState,
  consistId: string | undefined,
  pick: MapPick,
) {
  const own = routeLoco(state, consistId);
  if (!own) return null;
  const step = pickStep(state, own.loco, [], pick);
  if (!step) return null;
  const trainPullOut =
    step.kind === 'pullOut' && own.c.movementMode !== 'shunt';
  if (pick.kind !== 'track' || (!cargoStep(step) && !trainPullOut))
    return { ...own, step };
  const { edgeId, distance } = pick;
  const drive: ShuntStep = { kind: 'drive', edgeId, distance, label: '' };
  return { ...own, step: drive };
}

function commands(consistId: string, loco: string, step: ShuntStep): Command[] {
  if (step.kind === 'drive')
    return [
      {
        type: 'driveTo',
        consistId,
        edgeId: step.edgeId,
        distance: step.distance,
      },
    ];
  if (step.kind === 'pullOut')
    return [{ type: 'pullOut', consistId, signalId: step.signalId }];
  if (serviceStep(step)) return [serviceCommand(step, loco)];
  return [
    { type: 'planShunting', locomotiveId: loco, steps: [step] },
    { type: 'startShunting', locomotiveId: loco },
  ];
}

export function routeAction(
  state: GameState,
  consistId: string | undefined,
  pick: MapPick,
): PointerAction | null {
  const found = routeStep(state, consistId, pick);
  return found ? withCargoHint(state, found.loco, [], found.step) : null;
}

export function routeCommands(
  state: GameState,
  consistId: string | undefined,
  pick: MapPick,
): Command[] {
  const found = routeStep(state, consistId, pick);
  return found ? commands(found.c.id, found.loco, found.step) : [];
}
