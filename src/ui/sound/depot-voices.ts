import type { LineCue } from './line-hearing';
import { TABLE_START } from './recorded-workshop';
import type { GameState } from '../../shared/types';
import type { vehiclePoses } from '../../simulation/track';
import { depotPour, type Pour } from './depot-hearing';
import { workshopCues, type WorkshopCue } from './workshop-hearing';
import {
  locoBus,
  locoOutput,
  setBusVolume,
  type LocoBus,
  type LocoOutput,
} from './loco-output';
import { runningContext } from './sound-context';
import { placeSound, type Ears } from './sound-ears';
import { soundVolume } from './sound-level';
import { takeBuffer } from './sound-takes';

type Cue = WorkshopCue | Pour | LineCue;
type Voice = { output: LocoOutput; source: AudioBufferSourceNode; cue: Cue };
const voices = new Map<string, Voice>();
const drySwitchSounds = new Set<Cue['name']>([
  'handBranch',
  'handStraight',
  'tongue',
  'wire',
]);
const LEVEL = {
  handBranch: 0.48,
  handStraight: 0.48,
  tongue: 0.53,
  wire: 0.14,
  arm: 0.94,
  gate: 0.51,
  steel: 0.18,
  water: 0.35,
  coal: 0.53,
  tableRoll: 0.31,
  tableLock: 0.8,
  slag: 0.37,
  sand: 0.12,
  scrape: 0.47,
  tools: 0.43,
  pivot: 0.29,
  valve: 0.55,
  smokeDoor: 0.42,
  hoist: 0.38,
};

function start(bus: LocoBus, cue: Cue) {
  const buffer = takeBuffer(bus.ctx, cue.name, 'index' in cue ? cue.index : 0);
  if (!buffer) return;
  const output = locoOutput(bus);
  const source = bus.ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = 'loop' in cue ? cue.loop : cue.name === 'water';
  if (cue.name === 'tableRoll') source.loopStart = TABLE_START;
  source.connect(output.steam);
  const delay = source.loop ? 0 : 0.07;
  source.start(bus.ctx.currentTime + delay, cue.offset % buffer.duration);
  const voice = { output, source, cue };
  if ('loop' in cue && !cue.loop)
    source.onended = () => {
      if (voices.get(cue.key) !== voice) return;
      output.release();
      voices.delete(cue.key);
    };
  voices.set(cue.key, voice);
  return voice;
}

export function stopEquipment(active?: Set<string>) {
  for (const [key, { source, output }] of voices) {
    if (active?.has(key)) continue;
    output.release();
    source.stop(source.context.currentTime + 0.9);
    voices.delete(key);
  }
}

function position(bus: LocoBus, ears: Ears, cue: Cue, active: Set<string>) {
  const placement = placeSound(ears, cue.at);
  if (!placement.gain) return;
  const voice = voices.get(cue.key) ?? start(bus, cue);
  if (!voice) return;
  active.add(cue.key);
  voice.output.place({
    ...placement,
    echo: drySwitchSounds.has(cue.name) ? 0 : placement.echo,
    gain:
      placement.gain * LEVEL[cue.name] * ('strength' in cue ? cue.strength : 1),
  });
}

function keepTail(voice: Voice, state: GameState) {
  const { cue, source } = voice;
  if (!('loop' in cue) || cue.loop || !source.buffer) return false;
  return (
    'strength' in cue ||
    cue.name === 'tableLock' ||
    state.consists.some((c) => c.service && c.vehicleIds[0] === cue.vehicleId)
  );
}

export function soundEquipment(
  prev: GameState | null,
  state: GameState,
  ears: Ears | null,
  poses: ReturnType<typeof vehiclePoses>,
  line: LineCue[],
) {
  const ctx = ears && soundVolume('loco') && runningContext();
  const bus = ctx && locoBus(ctx);
  if (!ears || !bus || state.paused) return stopEquipment();
  const active = new Set<string>();
  const cues: Cue[] = workshopCues(prev, state, poses);
  cues.push(...line);
  for (const c of state.consists) {
    if (!c.service) continue;
    const pour = depotPour(state, c);
    if (pour) cues.push(pour);
  }
  for (const voice of voices.values())
    if (keepTail(voice, state)) cues.push(voice.cue);
  if (cues.length) setBusVolume(bus);
  for (const cue of cues) position(bus, ears, cue, active);
  stopEquipment(active);
}
