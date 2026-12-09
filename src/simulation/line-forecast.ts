import type { Consist, GameState, Vehicle } from '../shared/types';
import { freightBrakeRule } from './freight-brakes';
import { inboundRun, LINE_VMAX, outboundRun } from './line-run';
import type { LineRun } from './line-run';
import { runSupplies } from './line-supplies';
import { ownVehicle } from './prices';
import { KMH, tenderFirst, TENDER_FIRST_LIMIT } from './speed-profile';
import { transferBrakeRule } from './transfer-formation';

export type LineLimit =
  'Strecke' | 'Lok' | 'Wagen' | 'Tender voraus' | 'Bremsregel' | 'Zuglast';

const near = (a: number, b: number) => Math.abs(a - b) < 0.1;

function brakeLimit(s: GameState, c: Consist) {
  const trip = s.transfers.trips.find((t) => t.consistId === c.id);
  if (trip) return transferBrakeRule(s, trip.neighbourId).speedKmh * KMH;
  if (c.id === s.freight?.consistId) return freightBrakeRule(s).speedKmh * KMH;
  return Infinity;
}

const vmax = (vehicles: Vehicle[]) =>
  Math.min(...vehicles.map((v) => v.maxSpeed * KMH), Infinity);

export function limitOf(s: GameState, c: Consist, run: LineRun): LineLimit {
  if (run.peak < run.limit - 1 * KMH) return 'Zuglast';
  const vehicles = c.vehicleIds.map((id) => s.vehicles[id]);
  const locos = vehicles.filter((v) => v.kind === 'locomotive');
  if (near(brakeLimit(s, c), run.limit)) return 'Bremsregel';
  if (near(vmax(vehicles.filter((v) => v.kind !== 'locomotive')), run.limit))
    return 'Wagen';
  if (locos.some(tenderFirst) && near(TENDER_FIRST_LIMIT, run.limit))
    return 'Tender voraus';
  if (near(vmax(locos), run.limit)) return 'Lok';
  return near(LINE_VMAX, run.limit) ? 'Strecke' : 'Lok';
}

function supplies(s: GameState, c: Consist, meters: number) {
  const loco = c.vehicleIds
    .map((id) => s.vehicles[id])
    .find((v) => v.kind === 'locomotive' && ownVehicle(v));
  return loco ? runSupplies(loco, meters) : null;
}

export function lineForecast(
  s: GameState,
  c: Consist,
  portalId: string,
  inbound: boolean,
) {
  const run = (inbound ? inboundRun : outboundRun)(s, c, portalId);
  return {
    ...run,
    reason: limitOf(s, c, run),
    supplies: supplies(s, c, run.meters),
  };
}
