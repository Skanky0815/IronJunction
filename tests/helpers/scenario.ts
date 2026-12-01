import type { GameState } from '../../src/shared/types';
import { createWorld } from '../../src/simulation/world';
import { applyCommand, tick } from '../../src/simulation/engine';
import { validateSave } from '../../src/persistence/save';

export type Command = Parameters<typeof applyCommand>[1];

export function runUntil(
  s: GameState,
  done: (s: GameState) => boolean,
  maxTicks = 50000,
) {
  for (let i = 0; i < maxTicks && !done(s); i++) tick(s);
  if (!done(s)) throw Error(`Szenario nach ${maxTicks} Takten nicht erreicht.`);
  return s;
}

export function runCommands(s: GameState, commands: Command[]) {
  for (const command of commands) applyCommand(s, command);
  return s;
}

export function scenario(build: (s: GameState) => void): GameState {
  const s = createWorld();
  build(s);
  return validateSave(JSON.parse(JSON.stringify(s)));
}
