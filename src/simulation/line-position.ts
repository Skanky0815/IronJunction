import type { GameState, LineBlockState, LineTrain } from '../shared/types';
import { headSection, sectionCount, virtualLength } from './virtual-line';

const STANDING = 0.05;
const SIGNAL_REACH = 1;

function shownSection(s: GameState, line: LineBlockState, t: LineTrain) {
  const count = sectionCount(s, line.id);
  const k = Math.min(count, Math.max(0, headSection(s, line.id, t)) + 1);
  return t.direction === 'inbound' ? k : count - k + 1;
}

function lineStatus(s: GameState, line: LineBlockState, t: LineTrain) {
  const count = sectionCount(s, line.id);
  const shown = shownSection(s, line, t);
  const atEnd = t.position >= virtualLength(s, line.id) - SIGNAL_REACH;
  if (t.speed > STANDING || t.position < SIGNAL_REACH)
    return { waiting: false, status: `fährt in Abschnitt ${shown}/${count}` };
  if (t.direction === 'inbound' && atEnd)
    return {
      waiting: true,
      status: `wartet am Einfahrsignal ${s.network.stations?.[0]?.name ?? 'Bahnhof'}`,
    };
  return {
    waiting: true,
    status: `wartet am Blocksignal in Abschnitt ${shown}/${count}`,
  };
}

function distanceFromHome(s: GameState, line: LineBlockState, t: LineTrain) {
  const length = virtualLength(s, line.id);
  const head = Math.min(length, Math.max(0, t.position));
  return t.direction === 'inbound' ? 1 - head / length : head / length;
}

export function linePosition(s: GameState, line: LineBlockState, t: LineTrain) {
  return { ...lineStatus(s, line, t), fromHome: distanceFromHome(s, line, t) };
}
