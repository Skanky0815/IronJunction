import type { GameState, ThroughTraffic } from '../shared/types';
import { SIGNAL_STOP_DISTANCE } from './stop-distance';
import { stopBoard } from './stop-markers';

export type Move = { passes: string[]; stand: string[] };
type Direction = ThroughTraffic['direction'];

export const OVERTAKING_TRACKS = ['g2', 'g3', 'g4'];

export function entrySide(direction: Direction) {
  return direction === 'westbound' ? 'east' : 'west';
}

export function exitSide(direction: Direction) {
  return direction === 'westbound' ? 'west' : 'east';
}

export function homeSignalId(direction: Direction) {
  return direction === 'westbound' ? 'N' : 'V';
}

function harpEast(siding: string) {
  return siding === 'g2' ? ['cd2'] : ['cd2', 'cd'];
}

function harpWest(siding: string) {
  return siding === 'g2' ? ['ab'] : ['ab', 'ab2'];
}

const EAST_LINE = ['approachEast', 'east'];
const EAST_HEAD = ['east', 'ef', 'de'];
const WEST_HEAD = ['west', 'lead'];

function westbound(siding: string | null): Move[] {
  const first = { passes: EAST_LINE, stand: ['east'] };
  if (!siding)
    return [first, { passes: [...EAST_HEAD, 'g1', ...WEST_HEAD], stand: [] }];
  return [
    first,
    { passes: [...EAST_HEAD, ...harpEast(siding), siding], stand: [siding] },
    { passes: [siding, ...harpWest(siding), ...WEST_HEAD], stand: [] },
  ];
}

function eastbound(siding: string | null): Move[] {
  const first = { passes: ['lead'], stand: ['lead'] };
  if (!siding)
    return [
      first,
      { passes: [...WEST_HEAD, 'g1', ...EAST_HEAD, ...EAST_LINE], stand: [] },
    ];
  return [
    first,
    { passes: [...WEST_HEAD, ...harpWest(siding), siding], stand: [siding] },
    {
      passes: [siding, ...harpEast(siding), ...EAST_HEAD, ...EAST_LINE],
      stand: [],
    },
  ];
}

export function throughMoves(t: Pick<ThroughTraffic, 'direction' | 'siding'>) {
  return t.direction === 'westbound'
    ? westbound(t.siding)
    : eastbound(t.siding);
}

export const throughIndex: Record<ThroughTraffic['phase'], number> = {
  scheduled: 0,
  approaching: 0,
  atSignal: 1,
  passing: 1,
  entering: 1,
  overtaking: 2,
  leaving: 2,
};

export function sidingStop(s: GameState, siding: string, direction: Direction) {
  const travel = direction === 'westbound' ? -1 : 1;
  const signal = s.network.signals.find(
    (sig) =>
      sig.kind === 'ground' &&
      sig.position.edgeId === siding &&
      sig.position.direction === travel,
  )!;
  return signal.position.distance - travel * SIGNAL_STOP_DISTANCE;
}

export function exitGoal(s: GameState, direction: Direction) {
  const edgeId = direction === 'westbound' ? 'lead' : 'approachEast';
  return {
    edgeId,
    distance: stopBoard(s.network, edgeId, 1, ['stop'])!.position.distance,
  };
}
