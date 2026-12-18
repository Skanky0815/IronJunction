import type {
  Consist,
  GameState,
  LineBlockState,
  LineTrain,
} from '../shared/types';
import { lineRun, portalNeighbour, LINE_LENGTHS } from './line-run';
import { portalOfLine } from './portals';
import { consistLength } from './track';

export const LINE_SECTIONS: Record<string, number> = {
  westhafen: 2,
  falkenried: 2,
  lindenau: 3,
};

export type LineDirection = LineTrain['direction'];

export function virtualLength(s: GameState, lineId: string) {
  const neighbour = portalNeighbour(portalOfLine(s.network, lineId));
  return neighbour ? (LINE_LENGTHS[neighbour] ?? 0) : 0;
}

export function sectionCount(s: GameState, lineId: string) {
  const neighbour = portalNeighbour(portalOfLine(s.network, lineId));
  return neighbour ? (LINE_SECTIONS[neighbour] ?? 1) : 1;
}

export function sectionLength(s: GameState, lineId: string) {
  return virtualLength(s, lineId) / sectionCount(s, lineId);
}

function storedLines(s: GameState) {
  return s.lineBlocks ?? [];
}

export function lineOfTrain(s: GameState, consistId: string) {
  return storedLines(s).find((l) =>
    l.trains.some((t) => t.consistId === consistId),
  );
}

export function lineTrainOf(s: GameState, consistId: string) {
  return lineOfTrain(s, consistId)?.trains.find(
    (t) => t.consistId === consistId,
  );
}

export function trainLength(s: GameState, consistId: string) {
  const c = s.consists.find((x) => x.id === consistId);
  return c ? consistLength(s, c) : 0;
}

export function sectionsOf(s: GameState, lineId: string, t: LineTrain) {
  const size = sectionLength(s, lineId),
    count = sectionCount(s, lineId);
  const tail = Math.max(0, t.position - trainLength(s, t.consistId));
  const head = Math.min(t.position, virtualLength(s, lineId));
  if (head <= 1e-6) return [];
  const first = Math.min(count - 1, Math.floor(tail / size + 1e-9));
  const last = Math.min(count - 1, Math.ceil(head / size - 1e-9) - 1);
  const result: number[] = [];
  for (let k = first; k <= last; k++) result.push(k);
  return result;
}

export function headSection(s: GameState, lineId: string, t: LineTrain) {
  const size = sectionLength(s, lineId);
  return Math.ceil(t.position / size - 1e-9) - 1;
}

export function sectionOccupants(
  s: GameState,
  line: LineBlockState,
  direction: LineDirection,
  section: number,
  except?: string,
) {
  return line.trains.filter(
    (t) =>
      t.consistId !== except &&
      t.direction === direction &&
      sectionsOf(s, line.id, t).includes(section),
  );
}

export function opposingTrains(line: LineBlockState, direction: LineDirection) {
  return line.trains.filter((t) => t.direction !== direction);
}

export function falkenriedSection(
  s: GameState,
  lineId: string,
  direction: LineDirection,
) {
  return direction === 'outbound' ? 0 : sectionCount(s, lineId) - 1;
}

export function consistOfTrain(
  s: GameState,
  t: LineTrain,
): Consist | undefined {
  return s.consists.find((c) => c.id === t.consistId);
}

export function lineTrainEta(s: GameState, lineId: string, t: LineTrain) {
  const c = consistOfTrain(s, t);
  if (!c) return s.time;
  const end =
    t.direction === 'inbound'
      ? virtualLength(s, lineId)
      : virtualLength(s, lineId) + consistLength(s, c);
  const rest = Math.max(0, Math.round(end - t.position));
  if (!rest) return s.time;
  return s.time + lineRun(s, c, rest, t.direction === 'outbound').seconds;
}
