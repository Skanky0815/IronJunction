import type { Consist, GameState, Vehicle } from '../shared/types';
import { repairStands, depot } from './level-depot';
import { ownVehicle } from './prices';
import { locate } from './track';

export const WATER_WARNING = 0.1;
export const BOILER_RESERVE = 300;
export const SLAG_LIMITS = { warn: 20, stop: 40 };
export const SMOKEBOX_LIMITS = { warn: 4, stop: 8 };
const WINCH_ACCELERATION = 0.1;
const POOR_STEAM = 0.4;

export function defectOf(v: Vehicle | undefined) {
  return v?.trouble?.defect;
}

export function bufferCost(v: Vehicle) {
  return v.purchaseCost * 0.005;
}

export function working(v: Vehicle) {
  return v.kind === 'locomotive' && !defectOf(v);
}

export function wearsOut(v: Vehicle) {
  return v.kind === 'locomotive' && ownVehicle(v) && !v.loan;
}

function clogging(kg = 0, limits: { warn: number; stop: number }) {
  const over = (kg - limits.warn) / (limits.stop - limits.warn);
  return 1 - POOR_STEAM * Math.min(1, Math.max(0, over));
}

export function steaming(v: Vehicle) {
  if (!working(v)) return 0;
  if (!wearsOut(v)) return 1;
  return (
    clogging(v.slagKg, SLAG_LIMITS) * clogging(v.smokeboxKg, SMOKEBOX_LIMITS)
  );
}

export function leadLocomotive(s: GameState, ids: string[]) {
  return (
    ids.find((id) => working(s.vehicles[id])) ??
    ids.find((id) => s.vehicles[id].kind === 'locomotive')
  );
}

function servicePriority(v: Vehicle) {
  if (defectOf(v)) return 0;
  return v.loan ? 2 : 1;
}

export function servedEngine(s: GameState, c: Consist) {
  const engines = c.vehicleIds.map((id) => s.vehicles[id]);
  if (engines.some((v) => v.kind !== 'locomotive')) return null;
  return engines.toSorted(
    (a, b) => servicePriority(a) - servicePriority(b) || (a.id < b.id ? -1 : 1),
  )[0];
}

export function servedAlone(s: GameState, c: Consist): Consist {
  const engine = servedEngine(s, c);
  return engine ? { ...c, vehicleIds: [engine.id] } : c;
}

export function arrivalFacing(s: GameState, c: Consist) {
  return (servedEngine(s, c) ?? s.vehicles[c.vehicleIds[0]]).facing;
}

function winchTracks(s: GameState) {
  const table = depot(s.network)?.table;
  return [
    ...repairStands(s.network).map((stand) => stand.edgeId),
    ...(table ? [table.edge] : []),
  ];
}

export function winched(s: GameState, c: Consist) {
  if (c.offstage || c.vehicleIds.length !== 1) return false;
  if (!defectOf(s.vehicles[c.vehicleIds[0]])) return false;
  const tracks = winchTracks(s);
  return tracks.includes(locate(s.network, c.path, c.head).edgeId);
}

export function winchAcceleration(s: GameState, c: Consist) {
  return winched(s, c) ? WINCH_ACCELERATION : 0;
}

export function winchReaches(s: GameState, c: Consist, edgeId: string) {
  return !winched(s, c) || winchTracks(s).includes(edgeId);
}
