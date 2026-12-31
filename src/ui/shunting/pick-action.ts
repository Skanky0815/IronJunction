import { pointStep } from '../../simulation/point-loading';
import { hasShuntLimit } from '../../simulation/operating-track-spans';
import type { GameState, ShuntStep } from '../../shared/types';
import type { MapPick, PointerAction } from '../../rendering/world-view-types';
import { pickStep } from './shunting-options';
import { cargoHint } from './loading-options';
import {
  localPullOutAt,
  stationTrackAt,
} from '../../simulation/operating-track-spans';
import { pullOutZones } from '../../simulation/pull-out-zones';
import { cargoActionTitle } from '../../simulation/cargo-labels';

const TITLES: Record<ShuntStep['kind'], string> = {
  couple: 'Ankuppeln',
  detach: 'Abkuppeln',
  drive: 'Hierhin fahren',
  load: 'Beladen',
  unload: 'Entladen',
  sand: 'Besanden',
  water: 'Wasser nehmen',
  coal: 'Bekohlen',
  pullOut: 'Ausziehen',
  deslag: 'Entschlacken',
  smokebox: 'Rauchkammer reinigen',
  repair: 'Reparieren',
};

function detail(state: GameState, step: ShuntStep) {
  if (step.kind === 'drive') return {};
  if (step.kind !== 'pullOut') return { detail: step.label };
  const zone = pullOutZones(state.network).find(
    (z) => z.signalId === step.signalId,
  );
  return { detail: `${step.label} · über ${zone?.markerId} mit Freigabe` };
}

function title(step: ShuntStep, state: GameState) {
  if (step.kind === 'load' && pointStep(state, step.orderIds)) return 'Beladen';
  return step.kind === 'load' || step.kind === 'unload'
    ? cargoActionTitle(step.kind, step.site, state.network)
    : TITLES[step.kind];
}

export function stepAction(state: GameState, step: ShuntStep): PointerAction {
  return { kind: step.kind, title: title(step, state), ...detail(state, step) };
}

export function pickAction(
  state: GameState,
  loco: string,
  draft: ShuntStep[],
  pick: MapPick,
): PointerAction | null {
  const step = pickStep(state, loco, draft, pick);
  return step ? withCargoHint(state, loco, draft, step) : null;
}

export function withCargoHint(
  state: GameState,
  loco: string,
  draft: ShuntStep[],
  step: ShuntStep,
): PointerAction {
  const action = stepAction(state, step);
  if (step.kind !== 'drive') return action;
  const train = state.consists.find((c) => c.vehicleIds.includes(loco));
  if (
    train?.movementMode === 'shunt' &&
    localPullOutAt(state.network, step.edgeId, step.distance)
  )
    return {
      kind: 'pullOut',
      title: 'Ins Ausziehgleis fahren',
      detail: hasShuntLimit(state.network, step.edgeId)
        ? 'Rangierhalt Ra 10 beachten.'
        : 'Vor dem Prellbock halten.',
    };
  const hint =
    cargoHint(state, loco, draft, step.edgeId) ??
    (stationTrackAt(state.network, step.edgeId, step.distance)
      ? state.network.edges[step.edgeId].name
      : undefined);
  return hint ? { ...action, detail: hint } : action;
}
