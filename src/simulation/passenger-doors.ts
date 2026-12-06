import type { Consist, GameState } from '../shared/types';

export const DOOR_SECONDS = 2.5;

export function holdForDoors(s: GameState, c: Consist) {
  if (c.target !== null && c.speed === 0 && c.doorHold === undefined)
    c.doorHold = s.time + DOOR_SECONDS;
}

export const doorsHold = (s: GameState, c: Consist) =>
  c.doorHold !== undefined && s.time < c.doorHold;

export function openDoors(c: Consist) {
  delete c.doorHold;
}
