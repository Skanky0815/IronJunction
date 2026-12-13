import { SMOKEBOX_TRACK } from '../../simulation/service-spans';
import type { GameState, ShuntStep } from '../../shared/types';
import type { MapPick, PointerAction } from '../../rendering/world-view-types';
import { pickStep } from './shunting-options';
import { cargoHint } from './loading-options';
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

function title(step: ShuntStep) {
  if (step.kind === 'repair' && step.craneId === SMOKEBOX_TRACK)
    return 'Rauchkammer warten';
  return step.kind === 'load' || step.kind === 'unload'
    ? cargoActionTitle(step.kind, step.site)
    : TITLES[step.kind];
}

export function stepAction(state: GameState, step: ShuntStep): PointerAction {
  return { kind: step.kind, title: title(step), ...detail(state, step) };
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
  const hint = cargoHint(state, loco, draft, step.edgeId);
  return hint ? { ...action, detail: hint } : action;
}
