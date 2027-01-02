import { privateWagon } from '../shared/private-wagons';
import { a1Keys } from '../shared/saxon-a1';
import { localModels } from '../shared/bay-local-spec';
import type { GameState, Vehicle } from '../shared/types';
import { wagonClass } from './wagon-classes';
import { freightOrigin, type FreightOrigin } from './freight-direction';
import { requireNeighbourPortal } from './neighbour-connection';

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
  nm276: [0, 10],
  saxN20: [0, 10],
  saxN22: [0, 10],
  g: [0, 10],
  mffep: [0, 0],
  mffepcab: [0, 10],
  saxSpirit: [0, 0],
  saxLoebtau: [0, 10],
  saxFeher: [0, 0],
  saxGoerlitz: [0, 10],
  saxDea: [0, 0],
  saxRositz: [0, 10],
  saxKfw: [0, 0],
  saxPaucker: [0, 10],
  vcab: [0, 10],
  saxV86: [0, 10],
  saxV87: [0, 10],
  xcab: [0, 8],
  xplatform: [8, 0],
  mffe4920: [6, 0],
  gml: [0, 0],
  gmlcab: [0, 10],
  fischwagen: [0, 10],
  feld7249: [0, 10],
  iic13: [0, 10],
  pfw: [0, 10],
  omku: [0, 8],
  saxA6cab: [0, 8],
  saxA6: [0, 0],
  saxKm13: [0, 10],
  saxKm22: [0, 0],
  kr: [0, 10],
  omk: [8, 8],
  saxA1cab: [0, 8],
  saxA1: [8, 0],
  ommk: [0, 10],
  saxA10cab: [0, 10],
  saxA10: [0, 0],
  otmmk: [0, 10],
  smlru: [0, 10],
  smlprcab: [0, 10],
  bay310: [0, 0],
  bay310hoch: [0, 0],
  bay309: [0, 0],
  bay309cab: [0, 8],
  seg: [0, 0],
  segcab: [0, 8],
  sax416: [0, 0],
  sax416cab: [0, 10],
  sax322: [0, 0],
  sax316: [0, 0],
  sax316gm98: [0, 0],
  sax316gm00: [0, 0],
  mffeg: [0, 0],
  mffegcab: [0, 10],
  mffen: [0, 0],
  mffencab: [0, 10],
  bay258: [0, 0],
  bay258cab: [0, 10],
  bay301: [0, 0],
  bay301cab: [0, 10],
  el425: [0, 12],
  el449: [16, 0],
  elgm: [0, 0],
  elgmcab: [0, 10],
  sax316gm: [0, 0],
  sax322cab: [0, 10],
  sax316cab: [0, 10],
  sax316gmcab: [0, 10],
  sax349cab: [8, 0],
  sax484cab: [8, 0],
  sax349: [0, 0],
  sax484: [0, 0],
  eloqr: [0, 0],
  eloqrcab: [8, 0],
  sax447cab: [8, 0],
  sax447: [0, 0],
  bay313: [0, 0],
  bay313cab: [0, 8],
  bay349: [0, 0],
  bay358: [0, 0],
  bay351: [0, 10],
  bay356: [0, 10],
  sax15: [0, 10],
  sax15grau: [0, 10],
  saxRm12: [0, 10],
  saxRm18: [0, 10],
  ssml: [0, 10],
  saxSsml27: [0, 10],
  saxSsml53: [0, 10],
  hh: [0, 0],
  hhcab: [0, 10],
  bay339: [0, 0],
  bay339cab: [0, 8],
  bay243: [10, 10],
  pwg: [10, 10],
  pw: [10, 10],
  elPp04: [10, 10],
  oldABC: [10, 10],
  old91: [0, 10],
  elAbb97: [10, 10],
  badPw06: [10, 10],
  badAB07: [10, 10],
  badC07: [10, 10],
  el065: [0, 10],
  el069: [0, 10],
  ab3: [0, 10],
  b3: [0, 10],
  bc3: [0, 10],
  mffec3: [0, 10],
  c3: [0, 10],
  el073: [0, 10],
  d3: [0, 10],
  cc: [0, 10],
  sax3322: [0, 10],
  saxOne: [0, 10],
  saxAB97: [0, 10],
  saxBC97: [0, 10],
  saxBC: [0, 10],
  saxAB: [0, 10],
  saxC13: [0, 10],
  saxC95: [0, 0],
  saxBC01: [0, 0],
  cc04: [0, 10],
  cc06: [0, 10],
  cc12: [0, 10],
  cc12a: [0, 10],
  bb18: [0, 10],
  cc18: [0, 10],
  bcc05: [0, 10],
  bcc07: [0, 10],
  abc4: [0, 10],
  ab4: [0, 10],
  pwpostl: [8, 8],
  ...Object.fromEntries(
    Object.keys(localModels).map((key) => [key, [10, 10] as [number, number]]),
  ),
  gwl: [8, 8],
  pwpost: [10, 10],
  wr4u: [10, 10],
  ciwl1868: [10, 10],
  ciwl1180: [10, 10],
  wr6u: [10, 10],
};
const HAND_ONLY = new Set(['pw', 'gwl']);

const autoGoods = new Set(['bayNmi', 'bayNwl', 'nm276', 'gk372']);
function hasStand(key?: string) {
  return (
    !!key &&
    (a1Keys.includes(key) ||
      [
        'xplatform',
        'mffe4920',
        'eloqrcab',
        'el449',
        'sax447cab',
        'sax349cab',
        'sax484cab',
      ].includes(key) ||
      (key !== 'oldPost' && Object.hasOwn(localModels, key)))
  );
}
export function brakeEquipment(v: BrakeVehicle) {
  const c = wagonClass(v.model);
  const hand = c && HAND_BRAKES[c.key];
  const tank = privateWagon(v.model);
  const handWeight = tank?.braked
    ? 10
    : (hand?.[Number(v.brakeCab)] ?? (c && v.brakeCab ? 10 : 0));
  const automaticWeight =
    v.kind === 'locomotive'
      ? v.weight * 0.6
      : (c?.group === 'Person' && !HAND_ONLY.has(c.key)) ||
          autoGoods.has(c?.key ?? '')
        ? v.weight * 0.8
        : 0;
  return {
    handWeight,
    automaticWeight,
    openStand: (tank?.stand === 'hand' || hasStand(c?.key)) && !v.brakeCab,
    axles: c?.axles ?? 0,
  };
}

export function servedBrake(v: BrakeVehicle, brakemen?: string[]) {
  const equipment = brakeEquipment(v);
  const served = brakemen === undefined || brakemen.includes(v.id);
  return equipment.automaticWeight + (served ? equipment.handWeight : 0);
}

export function freightBrakeRule(
  s: GameState,
  origin: FreightOrigin = freightOrigin(s),
): FreightBrakeRule {
  const portal = requireNeighbourPortal(s.network, origin, 'inbound');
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
