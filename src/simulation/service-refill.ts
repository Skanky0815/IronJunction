import { refillCoalService } from './coal-service';
import type { Consist, GameState, ServiceKind } from '../shared/types';
import { supplyCapacity } from './locomotive-classes';
import { SERVICE_DURATION, WATER_CRANE_TIMING } from './service';

function fillingTime(kind: ServiceKind, remaining: number) {
  const end = kind === 'water' ? WATER_CRANE_TIMING.return : 0;
  const start = kind === 'water' ? WATER_CRANE_TIMING.swing : 0;
  return Math.max(
    0,
    Math.min(SERVICE_DURATION[kind] - start - end, remaining - end),
  );
}

export function refillService(s: GameState, c: Consist, dt: number) {
  const service = c.service!;
  if (service.kind !== 'water' && service.kind !== 'coal') return;
  if (service.kind === 'coal') return refillCoalService(s, c, dt);
  const before = fillingTime(service.kind, service.remaining);
  if (before === 0) return;
  const after = fillingTime(service.kind, service.remaining - dt);
  const vehicle =
    s.vehicles[
      c.vehicleIds.find((id) => s.vehicles[id].kind === 'locomotive')!
    ];
  const capacity = supplyCapacity(vehicle);
  const key = 'water';
  vehicle[key] += (capacity[key] - vehicle[key]) * ((before - after) / before);
}
