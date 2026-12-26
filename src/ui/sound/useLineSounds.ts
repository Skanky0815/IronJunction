import { useEffect, useRef } from 'react';
import type { GameState } from '../../shared/types';
import {
  closingBarriers,
  type Barriers,
  type Closing,
} from './crossing-closing';
import { ringCrossings } from './crossing-voices';
import { guardCalls, type Boarded } from './guard-calls';
import { playGuardWhistle } from './guard-voice';
import { placeSound, type Ears } from './sound-ears';

const CROSSING_MS = 250;

type Watch = { at: number; barriers: Barriers; closing: Closing[] };

function watchCrossings(last: Watch, state: GameState): Watch {
  const at = performance.now();
  if (at - last.at < CROSSING_MS) return last;
  return { at, ...closingBarriers(last.barriers, state) };
}

export function useLineSounds() {
  const boarded = useRef<Boarded | undefined>(undefined);
  const watch = useRef<Watch>({ at: -Infinity, barriers: [], closing: [] });
  useEffect(() => () => ringCrossings([], null), []);
  return (state: GameState, ears: Ears | null) => {
    if (!ears) return ringCrossings([], null);
    const guard = guardCalls(boarded.current, state);
    boarded.current = guard.boarded;
    watch.current = watchCrossings(watch.current, state);
    ringCrossings(watch.current.closing, ears);
    for (const at of guard.calls) playGuardWhistle(placeSound(ears, at));
  };
}
