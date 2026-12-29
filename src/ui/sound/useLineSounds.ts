import { onLineStop, type LineStop } from '../../rendering/line-motion';
import { lineCues } from './line-hearing';
import type { vehiclePoses } from '../../simulation/track';
import { soundPlatform, stopPlatform } from './platform-voices';
import { useEffect, useRef } from 'react';
import type { GameState } from '../../shared/types';
import {
  closingBarriers,
  type Barriers,
  type Closing,
} from './crossing-closing';
import { ringCrossings } from './crossing-voices';
import { soundJoints } from './joint-voice';
import { soundEquipment, stopEquipment } from './depot-voices';
import { guardCalls, type Boarded } from './guard-calls';
import { bufferContacts } from './buffer-contact';
import { bufferSounds, couplingSounds } from './coupling-sounds';
import { playGuardWhistle, playLineSound } from './guard-voice';
import { placeSound, type Ears } from './sound-ears';

const CROSSING_MS = 250;

type Watch = {
  at: number;
  barriers: Barriers;
  closing: Closing[];
  moving: Closing[];
};

function watchCrossings(last: Watch, state: GameState): Watch {
  const at = performance.now();
  if (at - last.at < CROSSING_MS) return last;
  return { at, ...closingBarriers(last.barriers, state) };
}

function playBuffers(prev: GameState, state: GameState, ears: Ears) {
  const nearby = bufferSounds(prev, state)
    .map(({ at, delay }) => ({ placement: placeSound(ears, at), delay }))
    .filter(({ placement }) => placement.gain > 0)
    .sort((a, b) => b.placement.gain - a.placement.gain)
    .slice(0, 6);
  for (const { placement, delay } of nearby.sort((a, b) => a.delay - b.delay))
    playLineSound('buffer', placement, delay);
}

function playMovement(prev: GameState, state: GameState, ears: Ears) {
  soundJoints(prev, state, ears);
  playBuffers(prev, state, ears);
  for (const { at, strength } of bufferContacts(prev, state)) {
    const p = placeSound(ears, at);
    playLineSound('impact', { ...p, gain: p.gain * strength });
  }
  for (const { name, at } of couplingSounds(prev, state))
    playLineSound(name, placeSound(ears, at));
}

function stopLineSounds() {
  ringCrossings([], null);
  stopEquipment();
  stopPlatform();
}

function useTrackWatch() {
  const previous = useRef<GameState | null>(null);
  const watch = useRef<Watch>({
    at: -Infinity,
    barriers: [],
    closing: [],
    moving: [],
  });
  const stops = useRef<LineStop[]>([]);
  useEffect(
    () =>
      onLineStop((stop) => {
        if (previous.current) stops.current.push(stop);
      }),
    [],
  );
  return { watch, stops, previous };
}

export function useLineSounds() {
  const { watch, stops, previous } = useTrackWatch();
  const depotState = useRef<GameState | null>(null);
  const boarded = useRef<Boarded | undefined>(undefined);
  useEffect(() => stopLineSounds, []);
  return (
    state: GameState,
    ears: Ears | null,
    poses: ReturnType<typeof vehiclePoses>,
  ) => {
    watch.current = watchCrossings(watch.current, state);
    const events = stops.current.splice(0);
    const line = ears
      ? lineCues(state, poses, watch.current.moving, events)
      : [];
    soundEquipment(depotState.current, state, ears, poses, line);
    depotState.current = state;
    const prev = previous.current;
    soundPlatform(prev, state, ears, poses);
    previous.current = ears ? state : null;
    if (!ears) return ringCrossings([], null);
    if (prev) playMovement(prev, state, ears);
    const guard = guardCalls(boarded.current, state);
    boarded.current = guard.boarded;
    ringCrossings(watch.current.closing, ears);
    for (const at of guard.calls) playGuardWhistle(placeSound(ears, at));
  };
}
