import type { Consist, GameState, Network, Vehicle } from '../shared/types';
import { facilities } from '../levels/catalog';
import { vehiclePartPoses } from './vehicle-part-poses';

export const PIT_LENGTH = 16;
const SLAG_SHARE = 0.1;
const FLY_ASH_SHARE = 0.02;

export function slagPitSpans(n: Network) {
  return (facilities(n)?.cleaning ?? []).flatMap((plan) => {
    const edge = n.edges[plan.track];
    if (plan.kind !== 'deslag' || !edge || plan.offset < 0) return [];
    const high = edge.geometry.length - plan.offset;
    return high < PIT_LENGTH
      ? []
      : [
          {
            edgeId: plan.track,
            low: high - PIT_LENGTH,
            high,
            label: plan.label,
          },
        ];
  });
}
export function slagPitSpan(n: Network, edgeId?: string) {
  const matches = slagPitSpans(n).filter(
    (p) => edgeId === undefined || edgeId === p.edgeId,
  );
  return matches.length === 1 ? matches[0] : null;
}
export function slagPitGoal(
  network: Network,
  length: number,
  direction: 1 | -1,
  edgeId?: string,
) {
  const pit = slagPitSpan(network, edgeId);
  if (!pit) return null;
  const distance = (pit.low + pit.high + direction * length) / 2;
  return { edgeId: pit.edgeId, distance };
}

export function occupiedPit(s: GameState, c: Consist) {
  if (c.vehicleIds.length !== 1 || c.offstage) return;
  const engine = vehiclePartPoses(s, c.vehicleIds[0]).find(
    (p) => p.partId !== 'tender',
  );
  if (!engine) return;
  return slagPitSpans(s.network).find(
    (p) =>
      p.edgeId === engine.edgeId &&
      engine.distance >= p.low &&
      engine.distance <= p.high,
  );
}
export function overSlagPit(s: GameState, c: Consist, edgeId?: string) {
  const pit = occupiedPit(s, c);
  return !!pit && (edgeId === undefined || pit.edgeId === edgeId);
}

export function burnFuel(v: Vehicle, kg: number) {
  const consumed = Math.min(v.fuel, kg);
  v.fuel -= consumed;
  v.slagKg = (v.slagKg ?? 0) + consumed * SLAG_SHARE;
  v.smokeboxKg = (v.smokeboxKg ?? 0) + consumed * FLY_ASH_SHARE;
}
