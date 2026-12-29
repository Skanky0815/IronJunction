import type { Consist, GameState } from '../shared/types';
import { inboundRun, outboundRun, runVmax } from './line-run';
import type { LineRun } from './line-run';
import { runSupplies } from './line-supplies';
import { ownVehicle } from './prices';
import { KMH, type VmaxReason } from './speed-profile';

export type LineLimit = VmaxReason | 'Strecke' | 'Zuglast';

function limitOf(
  s: GameState,
  c: Consist,
  run: LineRun,
  brakemen?: string[],
): LineLimit {
  if (run.peak < run.limit - 1 * KMH) return 'Zuglast';
  return runVmax(s, c, brakemen).reason;
}

function supplies(s: GameState, c: Consist, meters: number) {
  const loco = c.vehicleIds
    .map((id) => s.vehicles[id])
    .find((v) => v.kind === 'locomotive' && ownVehicle(v) && !v.loan);
  return loco ? runSupplies(loco, meters) : null;
}

export function lineForecast(
  s: GameState,
  c: Consist,
  portalId: string,
  inbound: boolean,
  brakemen?: string[],
) {
  const run = (inbound ? inboundRun : outboundRun)(s, c, portalId, brakemen);
  return {
    ...run,
    reason: limitOf(s, c, run, brakemen),
    supplies: supplies(s, c, run.meters),
  };
}
