import type {
  CargoOrder,
  Consist,
  GameState,
  ShuntStep,
} from '../shared/types';
import { industry } from './industries';
import { exchangeYard, formationTracks } from './level-shunting';
import { project } from './shunting-search';
import { consistLength, locate, occupancy } from './track';

export function track(
  s: GameState,
  edgeId: string,
  distance: number,
): ShuntStep {
  return {
    kind: 'drive',
    edgeId,
    distance,
    label: s.network.edges[edgeId].name,
  };
}

function room(s: GameState, train: Consist, edgeId: string, distance: number) {
  const at = project(s, train, { edgeId, distance });
  if (!at) return false;
  const rear = locate(s.network, at.path, at.head - consistLength(s, at));
  return (
    rear.edgeId === edgeId &&
    rear.distance >= 90 &&
    rear.distance <= s.network.edges[edgeId].geometry.length - 90
  );
}

function formationSteps(
  s: GameState,
  train: Consist,
  orders: CargoOrder[],
  edgeId: string,
  distance: number,
): ShuntStep[] {
  const step = track(s, edgeId, distance);
  step.label += ` · ${industry(orders[0].to, s).name}`;
  if (!exchangeYard(s)) return [step];
  const detach: ShuntStep = {
    kind: 'detach',
    wagonIds: orders.map((o) => o.vehicleId),
    label: step.label,
  };
  const front = locate(s.network, train.path, train.head);
  return front.edgeId === edgeId && Math.abs(front.distance - distance) < 0.05
    ? [detach]
    : [step, detach];
}
export function formation(
  s: GameState,
  train: Consist,
  orders: CargoOrder[],
): ShuntStep[] | null {
  if (
    s.vehicles[train.vehicleIds[0]].kind !== 'locomotive' &&
    s.vehicles[train.vehicleIds.at(-1)!].kind !== 'locomotive'
  )
    return null;
  const length = consistLength(s, train);
  const parts = occupancy(s);
  for (const edgeId of formationTracks(s)) {
    const size = s.network.edges[edgeId].geometry.length;
    if (
      size - 180 < length ||
      parts.some((p) => p.edgeId === edgeId && p.consistId !== train.id)
    )
      continue;
    for (const distance of [(size + length) / 2, (size - length) / 2]) {
      if (!room(s, train, edgeId, distance)) continue;
      return formationSteps(s, train, orders, edgeId, distance);
    }
  }
  return null;
}
