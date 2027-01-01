import { manualService } from '../levels/regions/operation';
import type { Car } from '../levels/network/through-trains';
import { stateLevel } from '../levels/catalog';
import { DAY, dayOf } from './service-day';
import type {
  GameState,
  IndustryId,
  ServiceId,
  ThroughServiceId,
  TravelDirection,
} from '../shared/types';
import { terminalPair } from './passenger-plan';
import { regularSlot } from './district-plan';
import type { LineId } from '../levels/network/timetable';
export type { LineId };
export type Guide = {
  arrival: number;
  departure: number;
  track: string;
  inbound: string;
  outbound: string;
  tutorial: string;
  note: string;
  area: string;
  departureHint: string;
  direction: 1 | -1;
  engine: string;
  platform: string;
  signal: string;
  portal: string;
  coaches: number;
};
export type ExchangeYard = {
  dropDirection: 'west' | 'east';
  clearance: number;
  stops: { drop: number; arrival: number; neck: number };
  delays: { shunt: number; test: number; drop: number };
  drop: string;
  arrival: string;
  pickup: string;
  neck: string;
  destination: IndustryId;
  wagons: string[];
  core: number;
  loadLabel: string;
  dwell: [number, number];
  formation: Car[];
};
type Switches = readonly (readonly [string, string])[];
type Loop = {
  head: readonly [string, number];
  via: string;
  neck: readonly [string, number];
  unloading: Switches;
  headSwitches: Switches;
  loopSwitches: Switches;
  returning: Switches;
};
export type Duty =
  | { kind: 'dispatch'; service: LineId; direction: 'westbound' | 'eastbound' }
  | { kind: 'manual'; guide: Guide }
  | {
      kind: 'turn';
      service: 'passenger';
      consist: string;
      track: string;
      loop: Loop;
      dwell: number;
      slots: number;
      returnAfter?: number;
    }
  | {
      kind: 'stop';
      service: LineId;
      line?: {
        id: string;
        consist: string;
        direction: TravelDirection;
      };
      west: string;
      east: string;
      dwell: number;
    }
  | { kind: 'exchange'; service: ThroughServiceId; yard: ExchangeYard };
export function duties(s: GameState) {
  const jobs = stateLevel(s)?.duties ?? [];
  const manual = manualService(s);
  if (!manual) return jobs;
  const { inbound, outbound, vehicles } = terminalPair(s);
  return jobs.map((job): Duty =>
    job.kind === 'manual'
      ? {
          ...job,
          guide: {
            ...job.guide,
            engine: vehicles[0].id,
            coaches: vehicles.length - 1,
            departureHint: manual.departureHint,
            inbound: inbound.category + ' ' + inbound.number,
            outbound: outbound.category + ' ' + outbound.number,
          },
        }
      : job,
  );
}
export function namedDuty(
  level: NonNullable<ReturnType<typeof stateLevel>>,
  consistId: string,
) {
  return level.duties.find(
    (d): d is Extract<Duty, { kind: 'stop' }> =>
      d.kind === 'stop' && d.line?.consist === consistId,
  );
}
export function jobForConsist(
  level: NonNullable<ReturnType<typeof stateLevel>>,
  service: LineId,
  consistId?: string,
) {
  const named = consistId && namedDuty(level, consistId);
  if (named) {
    if (named.service !== service) throw Error('Fremde Linie für ' + service);
    return named;
  }
  return level.duties.find(
    (d) =>
      d.kind !== 'manual' &&
      d.service === service &&
      !(d.kind === 'stop' && d.line),
  );
}
export function duty<K extends Duty['kind']>(
  s: GameState,
  kind: K,
  service?: LineId,
  consistId?: string,
) {
  if (service && consistId) {
    const level = stateLevel(s);
    const job = level && jobForConsist(level, service, consistId);
    return job?.kind === kind ? (job as Extract<Duty, { kind: K }>) : undefined;
  }
  return duties(s).find(
    (d): d is Extract<Duty, { kind: K }> =>
      d.kind === kind &&
      (!service || ('service' in d && d.service === service)),
  );
}
export function yard(s: GameState) {
  const plan = duty(s, 'exchange')!.yard;
  return s.linked?.yardWagons ? { ...plan, wagons: s.linked.yardWagons } : plan;
}
export function localName(s: GameState) {
  return s.network.stations![0].name;
}
export function firstSlot(s: GameState, service: LineId, consistId?: string) {
  return dayOf(s.time) * DAY + regularSlot(s, service, consistId).first;
}

export function pickupLabel(s: GameState) {
  return yard(s).arrival.toUpperCase() + ' → ' + yard(s).pickup.toUpperCase();
}

export function startDirection(s: GameState, service: LineId, counter = false) {
  const first = duty(s, 'dispatch', service)?.direction ?? 'westbound';
  if (!counter) return first;
  return first === 'westbound' ? 'eastbound' : 'westbound';
}

export function linkTiming(s: GameState) {
  const timing = stateLevel(s)?.timing;
  if (!timing) throw Error('Fahrzeiten für den Streckenanschluss fehlen.');
  return timing;
}

export function linkedDirection(s: GameState, service: ServiceId) {
  const plan = linkTiming(s);
  return plan.directions?.[service] ?? plan.direction;
}
