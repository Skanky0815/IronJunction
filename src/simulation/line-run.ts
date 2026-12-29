import { planningFleet } from './linked-fleet';
import { connectionFor } from './world-portals';
import type { Consist, GameState, Network, Portal } from '../shared/types';
import { steaming } from './locomotive-condition';
import { accelerationLimit, brakingDistance, SERVICE_BRAKE } from './motion';
import { consistVmax } from './speed-profile';
import { KMH } from './motion-constants';
import { LINE_VMAX_KMH } from './line-speed';

export const LINE_VMAX = LINE_VMAX_KMH * KMH;
export const LINE_MAX_TRAVEL_TIME = 4 * 3600;
const STEP = 0.5;
const MIN_SPEED = 1 * KMH;

export type LineRun = {
  seconds: number;
  speed: number;
  limit: number;
  peak: number;
  meters: number;
};

export function portalNeighbour(portal: Portal) {
  return portal.link.kind === 'virtual' ? portal.link.neighbourId : null;
}

export function lineLength(network: Network, portalId: string) {
  const portal = network.portals.find((p) => p.id === portalId);
  return (portal && connectionFor(network, portal)?.segment.meters) ?? 0;
}
export function runVmax(s: GameState, c: Consist, brakemen?: string[]) {
  const own = consistVmax(s, c, 'train', brakemen);
  return own.limit < LINE_VMAX
    ? own
    : { limit: LINE_VMAX, reason: 'Strecke' as const };
}

export function runLimit(s: GameState, c: Consist, brakemen?: string[]) {
  return runVmax(s, c, brakemen).limit;
}

function step(
  s: GameState,
  c: Consist,
  run: { speed: number; left: number; limit: number; stop: boolean },
) {
  const drive = accelerationLimit(s, { ...c, speed: run.speed });
  const braking = run.stop && run.left <= brakingDistance(run.speed) + 0.5;
  const next = braking
    ? Math.max(MIN_SPEED, run.speed - SERVICE_BRAKE * STEP)
    : Math.min(run.limit, run.speed + drive * STEP);
  const moved = Math.min(run.left, ((run.speed + next) * STEP) / 2);
  return { speed: next, moved };
}

const cache = new Map<string, LineRun>();
const CACHE_SIZE = 256;

function runKey(s: GameState, c: Consist, limit: number, legKey: string) {
  const vehicles = c.vehicleIds.map((id) => {
    const v = s.vehicles[id];
    return `${id}:${v.load}:${v.facing}:${v.maxSpeed}:${steaming(v).toFixed(3)}`;
  });
  return `${limit}|${legKey}|${vehicles.join(',')}`;
}

export function lineRun(
  s: GameState,
  c: Consist,
  meters: number,
  stop: boolean,
  brakemen?: string[],
): LineRun {
  const plan = planningFleet(s, c);
  if (plan) return lineRun(plan.state, plan.train, meters, stop, brakemen);
  const limit = runLimit(s, c, brakemen);
  const key = runKey(s, c, limit, `${meters}|${stop}`);
  const known = cache.get(key);
  if (known) return known;
  const result = simulateRun(s, c, { meters, stop, limit });
  if (cache.size >= CACHE_SIZE) cache.clear();
  cache.set(key, result);
  return result;
}

function simulateRun(
  s: GameState,
  c: Consist,
  { meters, stop, limit }: { meters: number; stop: boolean; limit: number },
): LineRun {
  const run = { speed: 0, left: meters, limit, stop, peak: 0 };
  let seconds = 0;
  while (run.left > 1e-6 && seconds < LINE_MAX_TRAVEL_TIME) {
    const { speed, moved } = step(s, c, run);
    if (moved <= 1e-9 && speed <= 1e-9) break;
    run.speed = speed;
    run.peak = Math.max(run.peak, speed);
    run.left -= moved;
    seconds += STEP;
  }
  return {
    seconds: Math.ceil(seconds),
    speed: stop ? 0 : run.speed,
    limit,
    peak: run.peak,
    meters,
  };
}

export function inboundRun(
  s: GameState,
  c: Consist,
  portalId: string,
  brakemen?: string[],
) {
  return lineRun(s, c, lineLength(s.network, portalId), false, brakemen);
}

export function outboundRun(
  s: GameState,
  c: Consist,
  portalId: string,
  brakemen?: string[],
) {
  return lineRun(s, c, lineLength(s.network, portalId), true, brakemen);
}
