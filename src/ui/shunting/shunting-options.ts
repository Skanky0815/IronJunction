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

const TRACKS = ['g1', 'g2', 'g3', 'g4'];
const SIDINGS: [string, string, number][] = [
  ['saw', 'Ladezone Sägewerk', 10],
  ['mine', 'Ladezone Schotterwerk', 10],
  ['shed', 'Lokschuppen', 20],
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

export function detachGroups(
  state: GameState,
  locomotiveId: string,
  draft: ShuntStep[],
): WagonGroup[] {
  const own = state.consists.find((c) => c.vehicleIds.includes(locomotiveId));
  const coupled = own?.vehicleIds.filter((id) => id !== locomotiveId) ?? [];
  const groups = draft.flatMap((step) =>
    step.kind === 'couple' ? [step.wagonIds] : [],
  );
  if (coupled.length) groups.unshift(coupled);
  return groups.map((wagonIds, i) => ({
    id: `g${i}`,
    label: groupLabel(state, wagonIds),
    wagonIds,
  }));
}

export function stepTitle(step: ShuntStep) {
  if (step.kind === 'drive') return `Fahren zu ${step.label}`;
  if (step.kind === 'couple') return `Ankuppeln ${step.label}`;
  return `Abstellen ${step.label}`;
}
