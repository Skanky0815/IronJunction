import type { GameState } from '../../shared/types';
import type { vehiclePoses } from '../../simulation/track';
import {
  locoBus,
  locoOutput,
  setBusVolume,
  type LocoOutput,
} from './loco-output';
import { platformCues, type Cue } from './platform-hearing';
import { runningContext } from './sound-context';
import { placeSound, type Ears } from './sound-ears';
import { takeBuffer } from './sound-takes';

const levels = {
  coachOpen: 0.48,
  coachShut: 0.46,
  steps: 0.24,
  case: 0.42,
  trolley: 0.29,
};
type Voice = Cue & { source: AudioBufferSourceNode; output: LocoOutput };
const active = new Set<Voice>();

function play(cue: Cue) {
  const ctx = runningContext();
  const bus = ctx && locoBus(ctx);
  const buffer = ctx && takeBuffer(ctx, cue.name);
  if (!bus || !buffer) return;
  setBusVolume(bus);
  const output = locoOutput(bus);
  const source = ctx.createBufferSource();
  const voice = { ...cue, source, output };
  source.buffer = buffer;
  source.detune.value = cue.cents;
  source.connect(output.steam);
  source.onended = () => {
    if (active.delete(voice)) output.release();
  };
  source.start(ctx.currentTime + 0.08);
  active.add(voice);
}

export function stopPlatform() {
  for (const { source, output } of active) {
    output.release();
    source.stop(source.context.currentTime + 0.45);
  }
  active.clear();
}

export function soundPlatform(
  prev: GameState | null,
  state: GameState,
  ears: Ears | null,
  poses: ReturnType<typeof vehiclePoses>,
) {
  if (!ears) return stopPlatform();
  for (const cue of platformCues(prev, state, poses)) {
    if (placeSound(ears, cue.at).gain > 0) play(cue);
  }
  for (const voice of active) {
    const p = placeSound(ears, voice.at);
    voice.output.place({ ...p, gain: p.gain * levels[voice.name] });
  }
}
