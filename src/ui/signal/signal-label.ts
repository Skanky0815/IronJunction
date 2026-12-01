import type { GameState, Signal } from '../../shared/types';
import { signalAspect } from '../../simulation/signalling';

function mainSignalLabel(a: ReturnType<typeof signalAspect>) {
  if (a === 'halt') return '7 · Halt (Hp 0)';
  return a === 'diverging'
    ? '8b · Abzweigfahrt (Hp 2)'
    : '8a · Fahrt frei (Hp 1)';
}

export function signalLabel(s: GameState, signal: Signal) {
  const a = signalAspect(s, signal.id);
  if (signal.kind === 'distant')
    return a === 'halt' ? '9 · Halt erwarten' : '10 · Fahrt erwarten';
  if (signal.kind === 'ground')
    return a === 'halt' ? '14 · Gleis gesperrt' : '14a · Sperrung aufgehoben';
  return mainSignalLabel(a);
}

export function compactAspectLabel(state: GameState, signal: Signal) {
  const a = signalAspect(state, signal.id);
  if (signal.kind === 'ground') return a === 'halt' ? '14' : '14a';
  if (a === 'halt') return 'Hp 0';
  return a === 'diverging' ? 'Hp 2' : 'Hp 1';
}
