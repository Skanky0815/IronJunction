import type { TrackPosition } from '../../shared/types';

export const LINE_LAYOUT = {
  shuntLimit: 300,
  entry: 400,
  exitDistant: 700,
  entryDistant: 1100,
  block: 1400,
  blockDistant: 2100,
  end: 2750,
};

export const WEST_SWITCH_X = 300;
export const EAST_SWITCH_X = 1360;
export const WEST_ACCESS_LENGTH = 230;
export const EAST_ACCESS_LENGTH = 430;

export function westLine(fromSwitch: number, inbound: boolean): TrackPosition {
  if (fromSwitch <= WEST_ACCESS_LENGTH)
    return {
      edgeId: 'west',
      distance: WEST_ACCESS_LENGTH - fromSwitch,
      direction: inbound ? 1 : -1,
    };
  return {
    edgeId: 'lead',
    distance: fromSwitch - WEST_ACCESS_LENGTH,
    direction: inbound ? -1 : 1,
  };
}

export function eastLine(fromSwitch: number, inbound: boolean): TrackPosition {
  const direction = inbound ? -1 : 1;
  if (fromSwitch <= EAST_ACCESS_LENGTH)
    return { edgeId: 'east', distance: fromSwitch, direction };
  return {
    edgeId: 'approachEast',
    distance: fromSwitch - EAST_ACCESS_LENGTH,
    direction,
  };
}
