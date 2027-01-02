import type { Command, Consist, GameState } from '../shared/types';

export type CommandOf<T extends Command['type']> = Extract<
  Command,
  { type: T }
>;
export type CommandContext = { automatic: boolean; prepared: boolean };
export type ConsistCommandType =
  | 'cargo'
  | 'readyFreight'
  | 'readyPassenger'
  | 'movementMode'
  | 'service'
  | 'stop'
  | 'reverse'
  | 'split'
  | 'couple'
  | 'move';
export type GlobalCommandType = Exclude<Command['type'], ConsistCommandType>;
export type ConsistCommand = CommandOf<ConsistCommandType>;
export type GlobalHandlers = {
  [K in GlobalCommandType]: (
    s: GameState,
    command: CommandOf<K>,
    context: CommandContext,
  ) => void;
};
export type ConsistHandlers = {
  [K in ConsistCommandType]: (
    s: GameState,
    c: Consist,
    command: CommandOf<K>,
    context: CommandContext,
  ) => void;
};
