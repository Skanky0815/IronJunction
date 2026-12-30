import { automaticConsist } from './freight';
import { signedOff } from './engine-stop';
import { staffCall } from './level-voices';
import {
  BOILER_RESERVE,
  SLAG_LIMITS,
  SMOKEBOX_LIMITS,
  WATER_WARNING,
  bufferCost,
  defectOf,
  wearsOut,
  working,
} from './locomotive-condition';
import { supplyCapacity } from './locomotive-classes';
import { brakingDistance } from './motion';
import { driverCall, radio, voiced } from './radio';
import { crossingOccupants, switchOccupants } from './signalling-conflicts';
import { occupancy } from './track';
import { voiceText } from '../shared/voice-lines';
import type {
  Cab,
  Consist,
  GameState,
  LocomotiveDefect,
  LocomotiveTrouble,
  LocomotiveWarning,
  ServiceKind,
  Vehicle,
} from '../shared/types';

export const CONDENSATE = { limit: 120, most: 300, perMeter: 12 };
const REPAIR_SHARE: Partial<Record<LocomotiveDefect, number>> = {
  boiler: 0.02,
  cylinder: 0.01,
  smokebox: 0.005,
};
export const DEFECTS: Record<
  LocomotiveDefect,
  { name: string; remedy: string }
> = {
  dry: {
    name: 'Feuer gelöscht, kein Wasser',
    remedy: 'Zum Wasserkran oder in den Lokschuppen schleppen.',
  },
  clinker: {
    name: 'Feuer erloschen, Rost verschlackt',
    remedy: 'Zur Schlackengrube oder in den Lokschuppen schleppen.',
  },
  boiler: {
    name: 'Kessel beschädigt',
    remedy: 'In den Lokschuppen schleppen.',
  },
  smokebox: {
    name: 'Rauchkammertür verzogen',
    remedy: 'In den Lokschuppen schleppen.',
  },
  cylinder: {
    name: 'Zylinderdeckel gebrochen',
    remedy: 'In den Lokschuppen schleppen.',
  },
};

export function defectCost(v: Vehicle) {
  const defect = defectOf(v);
  const share = (defect && REPAIR_SHARE[defect]) ?? 0;
  return v.purchaseCost * share + (v.trouble?.buffers ? bufferCost(v) : 0);
}

export function trouble(v: Vehicle): LocomotiveTrouble {
  return (v.trouble ??= { warned: [], dryMeters: 0 });
}

function warn(
  s: GameState,
  c: Consist,
  v: Vehicle,
  kind: LocomotiveWarning,
  due: boolean,
) {
  const warned = v.trouble?.warned.includes(kind) ?? false;
  if (due === warned) return;
  const t = trouble(v);
  if (!due) {
    t.warned = t.warned.filter((x) => x !== kind);
    return;
  }
  t.warned.push(kind);
  const call = voiced(driverCall(s, c), 'engine-warning', { kind });
  radio(s, call, voiceText(call.line, undefined, 'standard')!, 'warning');
}

function reportWear(s: GameState, c: Consist, v: Vehicle) {
  const low = v.water <= supplyCapacity(v).water * WATER_WARNING;
  warn(s, c, v, 'water', low);
  warn(s, c, v, 'empty', v.water <= 0);
  warn(s, c, v, 'slag', (v.slagKg ?? 0) >= SLAG_LIMITS.warn);
  warn(s, c, v, 'smokebox', (v.smokeboxKg ?? 0) >= SMOKEBOX_LIMITS.warn);
}

function wornOut(c: Consist, v: Vehicle): LocomotiveDefect | null {
  if ((v.trouble?.dryMeters ?? 0) >= BOILER_RESERVE)
    return c.cab?.locomotiveId === v.id ? 'boiler' : 'dry';
  if ((v.slagKg ?? 0) >= SLAG_LIMITS.stop) return 'clinker';
  if ((v.smokeboxKg ?? 0) >= SMOKEBOX_LIMITS.stop) return 'smokebox';
  return null;
}

function clearOfPoints(s: GameState, c: Consist) {
  const stop = c.head + brakingDistance(c.speed);
  const at = { ...c, head: Math.min(c.target ?? c.head, stop) };
  const then = { ...s, consists: [at] };
  const edges = occupancy(then).map((o) => o.edgeId);
  return (
    !s.network.portals.some((p) => edges.includes(p.position.edgeId)) &&
    !s.network.switches.some((sw) => switchOccupants(then, sw).length) &&
    !s.network.crossings.some((x) => crossingOccupants(then, x).length)
  );
}

function mayFail(s: GameState, c: Consist) {
  return (
    !c.offstage &&
    !s.transfers.trips.some((t) => t.consistId === c.id) &&
    clearOfPoints(s, c)
  );
}

function reportDry(s: GameState, c: Consist) {
  const call = voiced(driverCall(s, c), 'engine-dead', {});
  const text = voiceText(call.line, undefined, 'standard')!;
  radio(s, call, text, 'warning');
}

function report(s: GameState, v: Vehicle, defect: LocomotiveDefect) {
  const cost = Math.round(v.purchaseCost * (REPAIR_SHARE[defect] ?? 0));
  const facts = cost
    ? `${DEFECTS[defect].name}: ${cost} M Reparatur.`
    : `${DEFECTS[defect].name}.`;
  inspect(s, v.id, `defect-${defect}`, facts);
}

export function inspect(s: GameState, id: string, code: string, facts: string) {
  const said = s.events.filter((e) => e.radio?.line?.vars.code === code);
  const vars = { facts, code, turn: String(said.length) };
  const call = {
    line: { id: 'fine' as const, vars },
    role: 'inspector' as const,
    ...staffCall(s, 'inspector'),
    targets: [{ kind: 'vehicle' as const, id }],
  };
  radio(s, call, facts, 'warning');
}

export function breakDown(
  s: GameState,
  c: Consist,
  v: Vehicle,
  defect: LocomotiveDefect,
) {
  trouble(v).defect = defect;
  signedOff(s, c, v.id);
  if (defect === 'dry') reportDry(s, c);
  else report(s, v, defect);
}

export function judgeLocomotives(s: GameState, c: Consist, distance: number) {
  if (automaticConsist(s, c)) return;
  for (const id of c.vehicleIds) {
    const v = s.vehicles[id];
    if (!wearsOut(v) || !working(v)) continue;
    if (v.water <= 0) trouble(v).dryMeters += distance;
    else if (v.trouble) v.trouble.dryMeters = 0;
    reportWear(s, c, v);
    const defect = wornOut(c, v);
    if (defect && mayFail(s, c)) breakDown(s, c, v, defect);
  }
}

export function collectCondensate(c: Consist, dt: number) {
  const cab = c.cab!;
  if (c.speed || cab.drainsOpen) return;
  cab.condensate = Math.min(CONDENSATE.most, (cab.condensate ?? 0) + dt);
}

export function judgeCylinders(s: GameState, c: Consist, distance: number) {
  const cab = c.cab;
  const v = cab && s.vehicles[cab.locomotiveId];
  if (!cab || !v || !wearsOut(v) || distance <= 0) return;
  const water = cab.condensate ?? 0;
  if (cab.drainsOpen) {
    cab.condensate = Math.max(0, water - distance * CONDENSATE.perMeter);
    if (!cab.condensate) warn(s, c, v, 'cylinder', false);
    return;
  }
  if (water < CONDENSATE.limit) return;
  cab.condensate = 0;
  if (!v.trouble?.warned.includes('cylinder'))
    return warn(s, c, v, 'cylinder', true);
  if (working(v) && mayFail(s, c)) breakDown(s, c, v, 'cylinder');
}

export function validCondensate({ condensate = 0 }: Cab) {
  return (
    Number.isFinite(condensate) &&
    condensate >= 0 &&
    condensate <= CONDENSATE.most
  );
}

export function mend(v: Vehicle) {
  const { water } = supplyCapacity(v);
  if ((v.slagKg ?? 0) >= SLAG_LIMITS.warn) v.slagKg = 0;
  if ((v.smokeboxKg ?? 0) >= SMOKEBOX_LIMITS.warn) v.smokeboxKg = 0;
  if (v.water <= water * WATER_WARNING) v.water = water / 4;
  delete v.trouble;
}

function clearDefect(v: Vehicle) {
  const buffers = v.trouble?.buffers;
  delete v.trouble;
  if (buffers) trouble(v).buffers = buffers;
}

export function mendAfter(v: Vehicle, kind: ServiceKind) {
  if (kind === 'repair') return mend(v);
  const defect = defectOf(v);
  if (
    (kind === 'water' && defect === 'dry') ||
    (kind === 'deslag' && defect === 'clinker')
  )
    clearDefect(v);
}
