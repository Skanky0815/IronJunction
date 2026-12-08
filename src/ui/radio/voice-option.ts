import { useState } from 'react';
import type { GameState } from '../../shared/types';
import { regionalDialect } from '../../shared/voice-lines';

const KEY = 'ironjunction.regionalVoice';

function storedRegionalVoice() {
  try {
    return window.localStorage.getItem(KEY) !== 'false';
  } catch {
    return true;
  }
}

function storeRegionalVoice(enabled: boolean) {
  try {
    window.localStorage.setItem(KEY, String(enabled));
  } catch {
    return;
  }
}

export function useVoiceOption() {
  const [regionalVoice, setState] = useState(storedRegionalVoice);
  const setRegionalVoice = (enabled: boolean) => {
    storeRegionalVoice(enabled);
    setState(enabled);
  };
  return { regionalVoice, setRegionalVoice };
}

export function dialectOf(state: GameState, regional: boolean) {
  return regional
    ? regionalDialect(state.network.stations?.[0]?.id)
    : 'standard';
}
