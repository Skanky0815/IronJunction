import type { MapPick } from '../../rendering/world-view-types';
import type { GameState, ShuntStep } from '../../shared/types';
import { automaticConsist } from '../../simulation/freight';
import { coalDeliveryZone } from '../../simulation/coal-sites';

export type Destination = {
  id: string;
  label: string;
  edgeId: string;
  distance: number;
};
export type WagonGroup = { id: string; label: string; wagonIds: string[] };

const TRACKS = ['g0', 'g1', 'g2', 'g3', 'g4'];
const SIDINGS: [string, string, number][] = [
  ['saw', 'Ladezone Sägewerk', 10],
  ['mine', 'Ladezone Schotterwerk', 10],
  ['goodsShed', 'Ladezone Güterschuppen', 40],
  ['shed', 'Lokschuppen', 20],
  ['shedTwo', 'Lokschuppen Gleis 2', 20],
];

function place(id: string, label: string, edgeId: string, distance: number) {
  return { id, label, edgeId, distance };
}

export function destinations(state: GameState): Destination[] {
  const { edges } = state.network,
    end = (id: string) => edges[id].geometry.length;
  return [
    ...TRACKS.map((id) => place(id, edges[id].name, id, end(id) / 2)),
    ...SIDINGS.map(([id, label, back]) => place(id, label, id, end(id) - back)),
    place(
      'coal',
      'Entladezone Bw-Bansen',
      'coal',
      coalDeliveryZone(state.network).high,
    ),
    place('west', edges.west.name, 'west', 160),
  ];
}

function shortNumber(state: GameState, id: string) {
  return state.vehicles[id].number.replace(/^K\.P\.E\.V\.\s*/, '');
}

export function groupLabel(state: GameState, wagonIds: string[]) {
  const first = shortNumber(state, wagonIds[0]);
  if (wagonIds.length === 1) return first;
  return `${first} – ${shortNumber(state, wagonIds.at(-1)!)} (${wagonIds.length} Wagen)`;
}

export function parkedGroups(state: GameState): WagonGroup[] {
  return state.consists
    .filter(
      (c) =>
        !c.offstage &&
        !automaticConsist(state, c) &&
        c.vehicleIds.every((id) => state.vehicles[id].kind !== 'locomotive'),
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

export function stepTitle(step: ShuntStep) {
  if (step.kind === 'load') return `Beladen ${step.label}`;
  if (step.kind === 'unload') return `Entladen ${step.label}`;
  if (step.kind === 'drive') return `Fahren zu ${step.label}`;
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
  if (pick.kind === 'track')
    return trackStep(state, pick.edgeId, pick.distance);
  if (state.vehicles[pick.id]?.kind === 'locomotive') return null;
  return wagonStep(state, loco, draft, pick.id);
}
