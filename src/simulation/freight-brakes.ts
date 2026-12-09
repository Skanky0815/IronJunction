import type { Consist, GameState, Vehicle } from '../shared/types';
import { wagonClass } from './wagon-classes';
import { serviceEntry } from './service-portals';

export type FreightBrakeRule = { speedKmh: number; gradientPermille: number };
export type BrakeVehicle = Pick<
  Vehicle,
  'id' | 'model' | 'kind' | 'weight' | 'load' | 'brakeCab'
>;
export const DEFAULT_FREIGHT_BRAKES: FreightBrakeRule = {
  speedKmh: 30,
  gradientPermille: 0,
};
export const MAX_UNBRAKED_AXLES = 8;
const HAND_BRAKES: Record<string, [number, number]> = {
  g: [0, 10],
  gml: [0, 0],
  gmlcab: [0, 10],
  iic13: [0, 10],
  omk: [8, 8],
  ommk: [0, 10],
  otmmk: [0, 10],
  smlru: [0, 10],
  smlprcab: [0, 10],
  ssml: [0, 10],
  hh: [0, 0],
  hhcab: [0, 10],
  pwg: [10, 10],
  pw: [10, 10],
};

export function brakeEquipment(v: BrakeVehicle) {
  const c = wagonClass(v.model);
  const hand = c && HAND_BRAKES[c.key];
  const handWeight = hand?.[Number(v.brakeCab)] ?? 0;
  const automaticWeight =
    v.kind === 'locomotive'
      ? v.weight * 0.6
      : c?.group === 'Person' && !hand
        ? v.weight * 0.8
        : 0;
  return {
    handWeight,
    automaticWeight,
    openStand: c?.key === 'omk' && !v.brakeCab,
    axles: c?.axles ?? 0,
  };
}

export function servedBrake(v: BrakeVehicle, brakemen?: string[]) {
  const equipment = brakeEquipment(v);
  const served = brakemen === undefined || brakemen.includes(v.id);
  return equipment.automaticWeight + (served ? equipment.handWeight : 0);
}

export function freightBrakeRule(s: GameState): FreightBrakeRule {
  const portal = serviceEntry(s.network, 'freight', 'west');
  return (
    s.network.lines.find((line) => line.id === portal.lineId)?.freightBraking ??
    DEFAULT_FREIGHT_BRAKES
  );
}

function unbrakedRun(vehicles: BrakeVehicle[], brakemen?: string[]) {
  let run: string[] = [],
    axles = 0;
  for (const v of vehicles) {
    const brake = brakeEquipment(v);
    if (servedBrake(v, brakemen) > 0) {
      run = [];
      axles = 0;
    } else {
      run.push(v.id);
      axles += brake.axles;
    }
    if (axles > MAX_UNBRAKED_AXLES) return run;
  }
  return [];
}

export function freightBrakeReport(
  vehicles: BrakeVehicle[],
  rule: FreightBrakeRule = DEFAULT_FREIGHT_BRAKES,
  brakemen?: string[],
) {
  const mass = vehicles.reduce((sum, v) => sum + v.weight + v.load, 0);
  const brakeWeight = vehicles.reduce(
    (sum, v) => sum + servedBrake(v, brakemen),
    0,
  );
  const minimumPercent = Math.ceil(
    15 + rule.speedKmh * 0.5 + rule.gradientPermille * 2,
  );
  const requiredWeight = (mass * minimumPercent) / 100;
  const unbrakedIds = unbrakedRun(vehicles, brakemen);
  return {
    mass,
    brakeWeight,
    requiredWeight,
    minimumPercent,
    speedKmh: rule.speedKmh,
    actualPercent: mass ? (brakeWeight * 100) / mass : 0,
    unbrakedIds,
    safe: brakeWeight + 1e-6 >= requiredWeight && unbrakedIds.length === 0,
  };
}

export function freightBrakeReason(
  vehicles: BrakeVehicle[],
  rule: FreightBrakeRule,
) {
  const report = freightBrakeReport(vehicles, rule);
  if (report.unbrakedIds.length)
    return 'Zu viele ungebremste Wagenachsen hintereinander. Wagen mit Handbremse im Wagenzug verteilen.';
  return report.safe
    ? null
    : `Bremsprüfung: ${report.brakeWeight.toFixed(1)} t Bremsgewicht vorhanden, ${report.requiredWeight.toFixed(1)} t erforderlich (${report.minimumPercent} % bei ${rule.speedKmh} km/h).`;
}

export function freightBrakemen(s: GameState, c: Consist) {
  return trainBrakemen(s, c).map((mark) => mark.vehicleId);
}

export function trainBrakemen(s: GameState, c: Consist) {
  if (c.offstage || c.movementMode !== 'train') return [];
  const locomotives = c.vehicleIds.flatMap((id, i) =>
    s.vehicles[id].kind === 'locomotive' ? [i] : [],
  );
  if (!locomotives.length) return [];
  const trip = s.transfers.trips.find(
    (t) => t.consistId === c.id && t.phase === 'ordered',
  );
  const manned =
    trip?.formation.brakemen ??
    [s.goods, s.special, s.freight].find((t) => t?.consistId === c.id)
      ?.brakemen;
  return c.vehicleIds.flatMap((id, i) => {
    const vehicle = s.vehicles[id];
    if (
      brakeEquipment(vehicle).handWeight <= 0 ||
      (manned && !manned.includes(id))
    )
      return [];
    const engine = locomotives.reduce((nearest, candidate) =>
      Math.abs(candidate - i) < Math.abs(nearest - i) ? candidate : nearest,
    );
    const toward = (engine < i ? vehicle.facing : -vehicle.facing) as 1 | -1;
    return [{ vehicleId: id, toward }];
  });
}
