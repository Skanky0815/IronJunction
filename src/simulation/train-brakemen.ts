import type { Consist, GameState } from '../shared/types';
import { capable, manBrakesUpTo } from './brake-manning';
import { DEFAULT_FREIGHT_BRAKES, freightBrakeRule } from './freight-brakes';
import { SERVICES } from './train-services';
import { formationVehicles } from './transfer-formation-rules';
import { transferBrakeRule } from './transfer-formation';

function recordedBrakemen(s: GameState, c: Consist) {
  const trip = s.transfers.trips.find((t) => t.consistId === c.id);
  if (trip) return trip.formation.brakemen;
  for (const id of SERVICES) {
    const traffic = s[id];
    if (traffic?.consistId === c.id && 'brakemen' in traffic)
      return traffic.brakemen.length ? traffic.brakemen : null;
  }
  return null;
}

export function storedBrakemen(s: GameState, c: Consist) {
  const stored = recordedBrakemen(s, c);
  return stored?.every((id) => c.vehicleIds.includes(id)) ? stored : null;
}

export function trainBrakeRule(s: GameState) {
  const lined = s.network.portals.some(
    (p) => p.link.kind === 'virtual' && p.link.neighbourId,
  );
  if (!lined) return DEFAULT_FREIGHT_BRAKES;
  try {
    return freightBrakeRule(s);
  } catch {
    return DEFAULT_FREIGHT_BRAKES;
  }
}

export function consistBrakeRule(s: GameState, c: Consist) {
  const trip = s.transfers.trips.find((t) => t.consistId === c.id);
  return trip
    ? transferBrakeRule(
        s,
        trip.neighbourId,
        ['returning', 'entering'].includes(trip.phase) ? 'inbound' : 'outbound',
      )
    : trainBrakeRule(s);
}

export function assignedBrakemen(s: GameState, c: Consist) {
  const stored = storedBrakemen(s, c);
  if (stored) return stored;
  const vehicles = formationVehicles(c.vehicleIds.map((id) => s.vehicles[id]));
  return manBrakesUpTo(vehicles, consistBrakeRule(s, c)) ?? [];
}

function nearestEngine(engines: number[], i: number) {
  return engines.reduce((nearest, candidate) =>
    Math.abs(candidate - i) < Math.abs(nearest - i) ? candidate : nearest,
  );
}

export function trainBrakemen(s: GameState, c: Consist) {
  if (c.offstage || c.movementMode !== 'train') return [];
  const engines = c.vehicleIds.flatMap((id, i) =>
    s.vehicles[id].kind === 'locomotive' ? [i] : [],
  );
  if (!engines.length) return [];
  const manned = new Set(assignedBrakemen(s, c));
  return c.vehicleIds.flatMap((id, i) => {
    const vehicle = s.vehicles[id];
    if (!manned.has(id) || !capable(vehicle)) return [];
    const engine = nearestEngine(engines, i);
    const toward = (engine < i ? vehicle.facing : -vehicle.facing) as 1 | -1;
    return [{ vehicleId: id, toward }];
  });
}

export function freightBrakemen(s: GameState, c: Consist) {
  return trainBrakemen(s, c).map((mark) => mark.vehicleId);
}
