import { useEffect, useRef } from 'react';
import type { GameState } from '../../shared/types';
import { freshEvents, markOf, type Mark } from '../radio/radio-feed';
import { prepareTakes } from './sound-takes';
import { unlockSound } from './sound-context';
import { playSound, type SoundName } from './sound-engine';

const NOTICE_PAUSE_MS = 2500;

export function useChangeSound(
  value: unknown,
  name: SoundName,
  audible: boolean,
) {
  const previous = useRef(value);
  useEffect(() => {
    if (previous.current === value) return;
    previous.current = value;
    if (audible) playSound(name);
  }, [value, name, audible]);
}

function useSoundUnlock() {
  useEffect(() => {
    prepareTakes();
    window.addEventListener('pointerdown', unlockSound, true);
    window.addEventListener('keydown', unlockSound, true);
    return () => {
      window.removeEventListener('pointerdown', unlockSound, true);
      window.removeEventListener('keydown', unlockSound, true);
    };
  }, []);
}

export function trainBell(prev: Mark, state: GameState): SoundName | null {
  if (state.interlockingMode !== 'manual' || state.consists.some((c) => c.cab))
    return null;
  const lines = freshEvents(prev, state)?.map((e) => e.radio?.line?.id) ?? [];
  if (lines.includes('train-offer')) return 'offer';
  return lines.includes('train-announce') ? 'notice' : null;
}

export function useInterlockingBell(state: GameState) {
  const mark = useRef<Mark | undefined>(undefined);
  const lastBell = useRef(-Infinity);
  useSoundUnlock();
  useEffect(() => {
    const prev = mark.current;
    mark.current = markOf(state);
    const bell = prev === undefined ? null : trainBell(prev, state);
    const now = performance.now();
    const repeated = now - lastBell.current < NOTICE_PAUSE_MS;
    if (!bell || (bell === 'notice' && repeated)) return;
    lastBell.current = now;
    playSound(bell);
  }, [state]);
}
