import { useEffect, useRef } from 'react';
import type { GameState } from '../../shared/types';
import {
  closingBarriers,
  type Barriers,
  type Closing,
} from './crossing-closing';
import { ringCrossings } from './crossing-voices';
import { soundJoints } from './joint-voice';
import { soundDepot, stopDepot } from './depot-voices';
import { guardCalls, type Boarded } from './guard-calls';
import { bufferSounds, couplingSounds } from './coupling-sounds';
import { playGuardWhistle, playLineSound } from './guard-voice';
import { placeSound, type Ears } from './sound-ears';

const CROSSING_MS = 250;

type Watch = { at: number; barriers: Barriers; closing: Closing[] };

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

export function useLineSounds() {
  const previous = useRef<GameState | null>(null);
  const boarded = useRef<Boarded | undefined>(undefined);
  const watch = useRef<Watch>({ at: -Infinity, barriers: [], closing: [] });
  useEffect(
    () => () => {
      ringCrossings([], null);
      stopDepot();
    },
    [],
  );
  return (state: GameState, ears: Ears | null) => {
    soundDepot(state, ears);
    const prev = previous.current;
    previous.current = ears ? state : null;
    if (!ears) return ringCrossings([], null);
    if (prev) {
      soundJoints(prev, state, ears);
      playBuffers(prev, state, ears);
      for (const { name, at } of couplingSounds(prev, state))
        playLineSound(name, placeSound(ears, at));
    }
    const guard = guardCalls(boarded.current, state);
    boarded.current = guard.boarded;
    watch.current = watchCrossings(watch.current, state);
    ringCrossings(watch.current.closing, ears);
    for (const at of guard.calls) playGuardWhistle(placeSound(ears, at));
  };
}
