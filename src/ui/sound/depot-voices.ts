import type { GameState } from '../../shared/types';
import { depotPour, type Pour } from './depot-hearing';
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

type Voice = { output: LocoOutput; source: AudioBufferSourceNode };
const voices = new Map<string, Voice>();
const LEVEL = { water: 0.35, coal: 0.53 };

function start(bus: LocoBus, pour: Pour) {
  const buffer = takeBuffer(bus.ctx, pour.name, pour.index);
  if (!buffer) return;
  const output = locoOutput(bus);
  const source = bus.ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = pour.name === 'water';
  source.connect(output.steam);
  source.start(bus.ctx.currentTime, pour.offset % buffer.duration);
  const voice = { output, source };
  voices.set(pour.key, voice);
  return voice;
}

export function stopDepot(active?: Set<string>) {
  for (const [key, { source, output }] of voices) {
    if (active?.has(key)) continue;
    output.release();
    source.stop(source.context.currentTime + 0.9);
    voices.delete(key);
  }
}

export function soundDepot(state: GameState, ears: Ears | null) {
  if (!ears || !soundVolume('loco')) return stopDepot();
  const active = new Set<string>();
  for (const c of state.consists) {
    if (!c.service) continue;
    const pour = depotPour(state, c);
    if (!pour) continue;
    const placement = placeSound(ears, pour.at);
    if (!placement.gain) continue;
    const ctx = runningContext();
    const bus = ctx && locoBus(ctx);
    if (!bus) continue;
    const voice = voices.get(pour.key) ?? start(bus, pour);
    if (!voice) continue;
    setBusVolume(bus);
    active.add(pour.key);
    voice.output.place({
      ...placement,
      gain: placement.gain * LEVEL[pour.name],
    });
  }
  stopDepot(active);
}
