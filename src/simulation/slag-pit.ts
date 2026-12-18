import type { Consist, GameState, Network, Vehicle } from '../shared/types';
import { smokeboxSpan } from './service-spans';
import { vehiclePartPoses } from './vehicle-part-poses';

export const PIT_LENGTH = 16;
const SLAG_SHARE = 0.1;
const FLY_ASH_SHARE = 0.02;

export function slagPitSpan(network: Network) {
  const span = smokeboxSpan(network);
  if (!span) return null;
  const high = span.low - 4;
  if (high < PIT_LENGTH) return null;
  return { edgeId: span.edgeId, low: high - PIT_LENGTH, high };
}

export function slagPitGoal(
  network: Network,
  length: number,
  direction: 1 | -1,
) {
  const pit = slagPitSpan(network);
  if (!pit) return null;
  const distance = (pit.low + pit.high + direction * length) / 2;
  return { edgeId: pit.edgeId, distance };
}

export function overSlagPit(s: GameState, c: Consist) {
  const pit = slagPitSpan(s.network);
  if (!pit || c.vehicleIds.length !== 1 || c.offstage) return false;
  const engine = vehiclePartPoses(s, c.vehicleIds[0]).find(
    (p) => p.partId !== 'tender',
  );
  return (
    !!engine &&
    engine.edgeId === pit.edgeId &&
    engine.distance >= pit.low &&
    engine.distance <= pit.high
  );
}

export function burnFuel(v: Vehicle, kg: number) {
  const consumed = Math.min(v.fuel, kg);
  v.fuel -= consumed;
  v.slagKg = (v.slagKg ?? 0) + consumed * SLAG_SHARE;
  v.smokeboxKg = (v.smokeboxKg ?? 0) + consumed * FLY_ASH_SHARE;
}
