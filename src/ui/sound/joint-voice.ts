import type { GameState } from '../../shared/types';
import { jointTone } from './joint-tone';
import { locoBus, type LocoBus } from './loco-output';
import { railKnocks, type Knock } from './rolling-joints';
import { runningContext } from './sound-context';
import { placeSound, type Ears, type Placement } from './sound-ears';
import { takeBuffer } from './sound-takes';

function strike({ ctx, dry, wet }: LocoBus, p: Placement, hit: Knock) {
  const tone = jointTone(hit.vehicle, hit.axle, hit.joint.seed, hit.speed);
  const buffer = hit.joint.frog
    ? takeBuffer(ctx, 'frog')
    : takeBuffer(ctx, 'railJoint', tone.index);
  if (!buffer) return;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = tone.rate;
  const color = ctx.createBiquadFilter();
  color.type = 'highshelf';
  color.frequency.value = 1800;
  color.gain.value = tone.treble;
  const distance = ctx.createBiquadFilter();
  distance.type = 'lowpass';
  distance.Q.value = -3;
  distance.frequency.value = p.cutoff;
  const gain = ctx.createGain();
  gain.gain.value =
    p.gain * tone.level * (hit.joint.frog ? 1.4 : 10 ** (-3 / 20));
  const pan = ctx.createStereoPanner();
  pan.pan.value = p.pan;
  const send = ctx.createGain();
  send.gain.value = p.echo;
  source.connect(color).connect(distance).connect(gain);
  gain.connect(pan).connect(dry);
  gain.connect(send).connect(wet);
  source.start(ctx.currentTime + 0.01 + hit.delay);
}

export function soundJoints(prev: GameState, state: GameState, ears: Ears) {
  const ctx = runningContext();
  const bus = ctx && locoBus(ctx);
  if (!bus) return;
  for (const hit of railKnocks(prev, state)) {
    const placement = placeSound(ears, hit.joint.at);
    if (placement.gain > 0) strike(bus, placement, hit);
  }
}
