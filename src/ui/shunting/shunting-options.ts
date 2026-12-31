import { pointStep } from '../../simulation/point-loading';
import { signalName } from '../../shared/signal-labels';
import { hasShuntLimit } from '../../simulation/operating-track-spans';
import { slagPitSpan } from '../../simulation/slag-pit';
import type { MapPick } from '../../rendering/world-view-types';
import { cargoActionTitle } from '../../simulation/cargo-labels';
import type { GameState, Network, ShuntStep } from '../../shared/types';
import { powered } from '../../simulation/engine-guards';
import { working } from '../../simulation/locomotive-condition';
import { automaticConsist } from '../../simulation/freight';
import { cargoStepOn } from './loading-options';
import { serviceStepFor } from './service-options';
import { pullOutZoneAt } from '../../simulation/pull-out-zones';
import { inWorkshopSpan, workshopKind } from '../../simulation/workshop-goal';
import { localPullOutAt } from '../../simulation/operating-track-spans';

export type WagonGroup = { id: string; label: string; wagonIds: string[] };

function shortNumber(state: GameState, id: string) {
  return state.vehicles[id].number.replace(/^K\.P\.E\.V\.\s*/, '');
}

export function groupLabel(state: GameState, wagonIds: string[]) {
  const first = shortNumber(state, wagonIds[0]);
  if (wagonIds.length === 1) return first;
  const engine = wagonIds.some(
    (id) => state.vehicles[id].kind === 'locomotive',
  );
  const kind = engine ? 'Fahrzeuge' : 'Wagen';
  return `${first} – ${shortNumber(state, wagonIds.at(-1)!)} (${wagonIds.length} ${kind})`;
}

export function parkedGroups(state: GameState): WagonGroup[] {
  return state.consists
    .filter(
      (c) => !c.offstage && !automaticConsist(state, c) && !powered(state, c),
    )
    .map((c) => ({
      id: c.id,
      label: groupLabel(state, c.vehicleIds),
      wagonIds: [...c.vehicleIds],
    }));
}

function coupledEnds(state: GameState, locomotiveId: string) {
  const own = state.consists.find((c) => c.vehicleIds.includes(locomotiveId));
  if (!own) return [];
  const ids = own.vehicleIds,
    at = ids.indexOf(locomotiveId);
  const ahead = ids.slice(0, at),
    behind = ids.slice(at + 1);
  return [
    ...ahead.map((_, i) => ahead.slice(0, i + 1)),
    ...behind.map((_, i) => behind.slice(i)),
  ];
}

function plannedGroups(draft: ShuntStep[]) {
  return draft.flatMap((step) =>
    step.kind === 'couple' ? [step.wagonIds] : [],
  );
}

function detachedIn(draft: ShuntStep[]) {
  return new Set(
    draft.flatMap((step) => (step.kind === 'detach' ? step.wagonIds : [])),
  );
}

export function detachGroups(
  state: GameState,
  locomotiveId: string,
  draft: ShuntStep[],
): WagonGroup[] {
  const gone = detachedIn(draft);
  return [...coupledEnds(state, locomotiveId), ...plannedGroups(draft)]
    .filter((ids) => ids.every((id) => !gone.has(id)))
    .map((wagonIds, i) => ({
      id: `g${i}`,
      label: groupLabel(state, wagonIds),
      wagonIds,
    }));
}

export function stepTitle(
  step: ShuntStep,
  network: Network,
  state?: GameState,
) {
  if (state && step.kind === 'load' && pointStep(state, step.orderIds))
    return 'Beladen ' + step.label;
  if (step.kind === 'smokebox') return 'Rauchkammer reinigen · ' + step.label;
  if (step.kind === 'deslag') return 'Entschlacken · ' + step.label;
  if (step.kind === 'sand') return 'Besanden am Sandturm';
  if (step.kind === 'water') return `Wasser nehmen am ${step.label}`;
  if (step.kind === 'coal') return `Bekohlen an der ${step.label}`;
  if (step.kind === 'repair') return `Reparieren · ${step.label}`;
  if (step.kind === 'load' || step.kind === 'unload')
    return `${cargoActionTitle(step.kind, step.site, network)} ${step.label}`;
  if (step.kind === 'drive')
    return network &&
      hasShuntLimit(network, step.edgeId) &&
      localPullOutAt(network, step.edgeId, step.distance)
      ? 'Fahren bis vor Ra 10'
      : `Fahren zu ${step.label}`;
  if (step.kind === 'pullOut') return `Ausziehen ${step.label}`;
  if (step.kind === 'couple') return `Ankuppeln ${step.label}`;
  return `Abstellen ${step.label}`;
}

function trackStep(
  state: GameState,
  edgeId: string,
  distance: number,
): ShuntStep {
  const edge = state.network.edges[edgeId];
  return {
    kind: 'drive',
    edgeId,
    distance,
    label: `${edge.name} · ${Math.round(distance)} m`,
  };
}

function workshopStep(state: GameState, edgeId: string, distance: number) {
  const pit = slagPitSpan(state.network, edgeId);
  if (
    pit &&
    edgeId === pit.edgeId &&
    distance >= pit.low &&
    distance <= pit.high
  )
    return serviceStepFor(state.network, 'deslag', edgeId);
  return inWorkshopSpan(state.network, edgeId, distance)
    ? serviceStepFor(state.network, workshopKind(edgeId, state.network), edgeId)
    : null;
}

function pullOutStep(
  state: GameState,
  edgeId: string,
  distance: number,
): ShuntStep | null {
  const zone = pullOutZoneAt(state.network, edgeId, distance);
  return zone
    ? {
        kind: 'pullOut',
        signalId: zone.signalId,
        label: `hinter ${signalName(state.network, zone.signalId)}`,
      }
    : null;
}

function ownDetach(state: GameState, loco: string, id: string) {
  const own = state.consists.find((c) => c.vehicleIds.includes(loco));
  if (!own?.vehicleIds.includes(id)) return null;
  const ids = own.vehicleIds,
    at = ids.indexOf(id);
  return at > ids.indexOf(loco) ? ids.slice(at) : ids.slice(0, at + 1);
}

function wagonStep(
  state: GameState,
  loco: string,
  draft: ShuntStep[],
  id: string,
): ShuntStep | null {
  const own = ownDetach(state, loco, id);
  if (own)
    return { kind: 'detach', wagonIds: own, label: groupLabel(state, own) };
  const planned = draft.find(
    (s) => s.kind === 'couple' && s.wagonIds.includes(id),
  );
  if (planned && planned.kind === 'couple')
    return { kind: 'detach', wagonIds: planned.wagonIds, label: planned.label };
  const group = parkedGroups(state).find((g) => g.wagonIds.includes(id));
  return group
    ? { kind: 'couple', wagonIds: group.wagonIds, label: group.label }
    : null;
}

export function pickStep(
  state: GameState,
  loco: string,
  draft: ShuntStep[],
  pick: MapPick,
): ShuntStep | null {
  if (pick.kind === 'slagPit')
    return serviceStepFor(state.network, 'deslag', pick.edgeId);
  if (pick.kind === 'sand')
    return serviceStepFor(state.network, 'sand', pick.craneId);
  if (pick.kind === 'waterCrane')
    return serviceStepFor(state.network, 'water', pick.craneId);
  if (pick.kind === 'coaling')
    return serviceStepFor(state.network, 'coal', pick.craneId);
  if (pick.kind === 'track')
    return (
      workshopStep(state, pick.edgeId, pick.distance) ??
      cargoStepOn(state, loco, draft, pick.edgeId) ??
      pullOutStep(state, pick.edgeId, pick.distance) ??
      trackStep(state, pick.edgeId, pick.distance)
    );
  const v = state.vehicles[pick.id];
  if (v?.kind === 'locomotive' && working(v)) return null;
  return wagonStep(state, loco, draft, pick.id);
}
