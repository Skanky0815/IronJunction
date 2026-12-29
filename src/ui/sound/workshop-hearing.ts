import type { Consist, GameState, Point } from '../../shared/types';
import { tablePlan } from '../../simulation/level-depot';
import { tableCenter } from '../../simulation/turntable';
import { connectedCoalCrane } from '../../simulation/coal-sites';
import { HUNT_SECONDS } from '../../simulation/coal-service';
import { connectedWaterCrane } from '../../simulation/water-cranes';
import { SERVICE_DURATION, WATER_CRANE_TIMING } from '../../simulation/service';
import { MAINTENANCE } from '../../simulation/maintenance';
import type { vehiclePoses } from '../../simulation/track';
import { TABLE_START, type WorkshopTake } from './recorded-workshop';

export type WorkshopCue = {
  key: string;
  name: WorkshopTake;
  vehicleId?: string;
  at: Point;
  loop: boolean;
  offset: number;
};

type Timing = { elapsed: number; remaining: number; before: number };
type Emit = (name: WorkshopTake, offset?: number) => void;

function tableCues(prev: GameState | null, s: GameState): WorkshopCue[] {
  const table = s.turntable;
  if (!table) return [];
  const moving = table.angle !== table.target;
  const last = prev?.turntable;
  if (
    !moving &&
    (!last || last.angle === last.target || last.target !== table.angle)
  )
    return [];
  const name = moving ? 'tableRoll' : 'tableLock';
  const departing =
    moving &&
    tablePlan(s.network).bays.some(
      (b) => b.angle === (last?.angle ?? table.angle),
    );
  const offset = moving && !departing ? TABLE_START : 0;
  return [
    { key: name, name, at: tableCenter(s.network), loop: moving, offset },
  ];
}

function water({ elapsed, remaining, before }: Timing, emit: Emit) {
  const start = WATER_CRANE_TIMING.swing;
  const end = SERVICE_DURATION.water - WATER_CRANE_TIMING.return;
  if (before < 0 && elapsed < start) emit('pivot');
  if (before < start && elapsed >= start) emit('valve');
  if (before < end && elapsed >= end) emit('valve');
  if (before < end + 1 && remaining <= WATER_CRANE_TIMING.return - 1)
    emit('pivot');
}

function workshop(
  kind: NonNullable<Consist['service']>['kind'],
  timing: Timing,
  emit: Emit,
) {
  const { elapsed, remaining, before } = timing;
  if (kind === 'water') water(timing, emit);
  if (kind === 'sand' && elapsed >= 2.5 && remaining > 2.5)
    emit('sand', elapsed - 2.5);
  if (kind === 'deslag') emit('slag', elapsed);
  if (kind === 'smokebox') {
    if (before < 0 && elapsed < 3) emit('smokeDoor');
    if (elapsed >= 3 && remaining > 3) emit('scrape', elapsed - 3);
    if (before < SERVICE_DURATION.smokebox - 2 && remaining <= 2)
      emit('smokeDoor');
  }
  if (kind === 'repair' && Math.floor(before / 23) < Math.floor(elapsed / 23))
    emit('tools');
  if (kind === 'coal') {
    const t = elapsed % HUNT_SECONDS;
    if (
      (t >= 3 && t < 8) ||
      (t >= 14 && t < 19) ||
      (t >= 22 && t < 24) ||
      t >= 28
    )
      emit('hoist', t);
  }
}

function timing(c: Consist, prev: GameState | null): Timing {
  const service = c.service!;
  const duration =
    service.coal?.duration ??
    (service.maintenance
      ? MAINTENANCE.duration
      : SERVICE_DURATION[service.kind]);
  const elapsed = duration - service.remaining;
  const old = prev?.consists.find((other) => other.id === c.id)?.service;
  const same = old?.kind === service.kind && old.remaining >= service.remaining;
  const before =
    same && old.remaining !== duration
      ? duration - old.remaining
      : elapsed > 0 && elapsed < 1
        ? -1
        : elapsed;
  return { elapsed, remaining: service.remaining, before };
}

function location(
  s: GameState,
  c: Consist,
  poses: ReturnType<typeof vehiclePoses>,
) {
  const id = c.vehicleIds[0];
  if (c.service?.kind === 'water')
    return connectedWaterCrane(s, id)?.site.ground;
  if (c.service?.kind === 'coal') return connectedCoalCrane(s, id)?.ground;
  return poses.find((p) => p.id === id);
}

export function workshopCues(
  prev: GameState | null,
  s: GameState,
  poses: ReturnType<typeof vehiclePoses>,
) {
  if (s.paused) return [];
  const dt = prev ? s.time - prev.time : 0;
  if (prev && (prev.levelId !== s.levelId || dt < 0 || dt > 5)) prev = null;
  const cues = tableCues(prev, s);
  for (const c of s.consists) {
    if (!c.service || c.offstage || c.speed) continue;
    const at = location(s, c, poses);
    if (!at) continue;
    workshop(c.service.kind, timing(c, prev), (name, offset) => {
      cues.push({
        key: name + ':' + c.vehicleIds[0],
        vehicleId: c.vehicleIds[0],
        name,
        at,
        loop: offset !== undefined,
        offset: offset ?? 0,
      });
    });
  }
  return cues;
}
