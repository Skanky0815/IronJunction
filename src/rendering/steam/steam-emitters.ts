import type { Puff, SteamField } from './steam-field';
import { dice, textSeed } from './steam-noise';
import { puff } from './steam-puffs';
import type { Gain, PuffKind, Vec3 } from './steam-puffs';
import {
  beatRate,
  beatsBetween,
  beatStride,
  COASTING,
  DRAIN_DISTANCE,
  DRAIN_STAND,
  effortOf,
  LOCO_BUDGET,
  MAX_BEATS_PER_STEP,
  RATES,
  STILL,
  ticksBetween,
  VALVE_STAND,
  valveOpen,
} from './steam-rules';

export const MAX_GAP = 4;
const MAX_SPAN = 1;
const CARRY = 0.3;
const JUMP = 30;
const DRAIN_PUSH = 3.4;
const START_DISTANCE = 20;

export type LocoSteam = {
  id: string;
  time: number;
  phase: number;
  speed: number;
  acceleration: number;
  velocity: { x: number; y: number };
  axis: { x: number; y: number };
  chimney: Vec3;
  cylinders: Vec3[];
  valve: Vec3;
  coaling: boolean;
  drains?: boolean;
  sheltered: boolean;
  visible: boolean;
};
export type SteamView = { lod: number; ambient: boolean };

type Track = {
  seed: number;
  time: number;
  phase: number;
  phaseTime: number;
  phaseAt: Vec3;
  beats: number;
  puffs: number;
  seenAt: number;
  stoppedAt: number | null;
  stood: number;
  run: number;
  slots: Float64Array;
  slot: number;
};
type Run = {
  track: Track;
  loco: LocoSteam;
  view: SteamView;
  field: SteamField;
};

function createTrack(loco: LocoSteam): Track {
  const moving = loco.speed > STILL;
  return {
    seed: textSeed(loco.id),
    time: loco.time,
    phase: loco.phase,
    phaseTime: loco.time,
    phaseAt: loco.chimney,
    beats: 0,
    puffs: 0,
    seenAt: loco.time,
    stoppedAt: moving ? null : -Infinity,
    stood: moving ? 0 : Infinity,
    run: moving ? Infinity : 0,
    slots: new Float64Array(LOCO_BUDGET).fill(-Infinity),
    slot: 0,
  };
}

function release({ track, field }: Run, p: Puff) {
  if (track.slots[track.slot] > p.birth) return;
  track.slots[track.slot] = p.birth + p.life;
  track.slot = (track.slot + 1) % LOCO_BUDGET;
  field.emit(p);
}

function send(
  run: Run,
  kind: PuffKind,
  at: Vec3,
  birth: number,
  push?: Vec3,
  gain: Gain = {},
) {
  const roll = dice(run.track.seed, run.track.puffs++),
    size = (gain.size ?? 1) * (1.6 - 0.6 * run.view.lod);
  release(run, puff(kind, at, birth, roll, push, { ...gain, size }));
}

function timers(track: Track, loco: LocoSteam, dt: number) {
  if (loco.speed <= STILL) {
    track.stoppedAt ??= loco.time;
    return;
  }
  if (track.stoppedAt !== null) {
    track.stood = loco.time - track.stoppedAt;
    track.run = 0;
    track.stoppedAt = null;
  }
  track.run += loco.speed * dt;
}

function drainPush(loco: LocoSteam, i: number) {
  const outlet = loco.cylinders[i];
  const side = i % 2 ? 1 : -1;
  const opposite = loco.cylinders[i - side];
  const dx = outlet.x - opposite.x;
  const dy = outlet.y - opposite.y;
  const span = Math.hypot(dx, dy);
  return {
    x:
      (span ? dx / span : -side * loco.axis.y) * DRAIN_PUSH +
      loco.velocity.x * 0.6,
    y:
      (span ? dy / span : side * loco.axis.x) * DRAIN_PUSH +
      loco.velocity.y * 0.6,
    z: 0,
  };
}

function drains(run: Run) {
  const { loco, track } = run,
    rate = RATES.drain * run.view.lod * (loco.cylinders.length > 2 ? 0.5 : 1);
  if (!(
    loco.drains ??
    (track.run < DRAIN_DISTANCE && track.stood >= DRAIN_STAND)
  ))
    return;
  for (const birth of ticksBetween(track.time, loco.time, rate))
    loco.cylinders.forEach((cylinder, i) => {
      send(run, 'drain', cylinder, birth, drainPush(loco, i));
    });
}

function exhaust(run: Run, at: Vec3, birth: number, stride: number) {
  const { loco, track } = run,
    starting = track.run < START_DISTANCE,
    effort = Math.max(effortOf(loco.acceleration), starting ? 0.9 : 0),
    index = track.beats / stride,
    merged = Math.min(1.6, Math.sqrt(stride)),
    carry = { x: loco.velocity.x * CARRY, y: loco.velocity.y * CARRY };
  send(
    run,
    'steam',
    at,
    birth,
    { ...carry, z: 3.5 * effort },
    { alpha: (0.7 + 0.3 * effort) * merged, size: starting ? 1.25 : 1 },
  );
  if (stride === 1)
    send(run, 'steam', at, birth + 0.09, { ...carry, z: 2.5 * effort });
  if (effort > 0.5 || index % 2 === 0)
    send(
      run,
      'smoke',
      at,
      birth + 0.05,
      { ...carry, z: 2.5 * effort },
      { alpha: (0.75 + 0.45 * effort) * merged, shade: 0.25 * effort },
    );
}

function chimneyAt({ track, loco }: Run, f: number): Vec3 {
  const a = track.phaseAt,
    b = loco.chimney;
  if (Math.hypot(b.x - a.x, b.y - a.y) > JUMP) return b;
  return {
    x: a.x + (b.x - a.x) * f,
    y: a.y + (b.y - a.y) * f,
    z: b.z,
  };
}

function beats(run: Run) {
  const { track, loco, view } = run,
    count = Math.min(MAX_BEATS_PER_STEP, beatsBetween(track.phase, loco.phase)),
    span = Math.min(MAX_SPAN, Math.max(1e-3, loco.time - track.phaseTime)),
    stride = beatStride(beatRate(track.phase, loco.phase, span), view.lod),
    working = loco.visible && loco.acceleration > COASTING;
  for (let k = 1; k <= count; k++) {
    const f = k / count;
    if (working && track.beats % stride === 0)
      exhaust(run, chimneyAt(run, f), loco.time - span * (1 - f), stride);
    track.beats++;
  }
  if (loco.phase === track.phase) return;
  track.phase = loco.phase;
  track.phaseTime = loco.time;
  track.phaseAt = loco.chimney;
}

function stream(
  run: Run,
  kind: Exclude<PuffKind, 'steam' | 'smoke' | 'drain'>,
  at: Vec3,
  push?: Vec3,
) {
  const rate = RATES[kind] * run.view.lod;
  for (const birth of ticksBetween(run.track.time, run.loco.time, rate))
    send(run, kind, at, birth, push);
}

function standing(run: Run) {
  const { track, loco, view } = run,
    since = Math.max(track.stoppedAt ?? loco.time, track.seenAt),
    open = view.ambient && !loco.sheltered;
  if (loco.coaling) stream(run, 'firing', loco.chimney);
  else if (open) stream(run, 'idle', loco.chimney);
  if (
    open &&
    loco.time - since >= VALVE_STAND &&
    valveOpen(track.seed, loco.time)
  )
    stream(run, 'valve', loco.valve);
}

function coasting({ loco }: Run) {
  return {
    x: loco.velocity.x * CARRY,
    y: loco.velocity.y * CARRY,
    z: 0,
  };
}

function advance(run: Run) {
  const { track, loco } = run,
    dt = loco.time - track.time;
  if (dt <= 0) return;
  timers(track, loco, dt);
  beats(run);
  if (loco.visible && loco.speed <= STILL) standing(run);
  else if (loco.visible && loco.acceleration <= COASTING)
    stream(run, 'drift', loco.chimney, coasting(run));
  if (
    loco.visible &&
    (loco.drains || (loco.speed > STILL && loco.acceleration > COASTING))
  )
    drains(run);
  track.time = loco.time;
}

export function createEmitters(field: SteamField) {
  const tracks = new Map<string, Track>();
  let last = -Infinity;
  return {
    step(time: number, locos: LocoSteam[], view: SteamView) {
      if (time < last || time - last > MAX_GAP) tracks.clear();
      if (time < last) field.clear();
      last = time;
      const seen = new Set(locos.map((l) => l.id));
      for (const id of tracks.keys()) if (!seen.has(id)) tracks.delete(id);
      for (const loco of locos) {
        const track = tracks.get(loco.id);
        if (track) advance({ track, loco, view, field });
        else tracks.set(loco.id, createTrack(loco));
      }
    },
    get size() {
      return tracks.size;
    },
  };
}
export type Emitters = ReturnType<typeof createEmitters>;
