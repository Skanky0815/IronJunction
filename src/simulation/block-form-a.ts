import type { GameState, LineBlockState } from '../shared/types';
import type { CommandOf } from './engine-command-types';
import { emit } from './engine-events';
import { lineDef, lineStatus, type LineDirection } from './line-blocks';
import { trainName } from './neighbours';
import { occupancy } from './track';
import { sectionOccupants } from './virtual-line';

type Line = LineBlockState;
type Operation = CommandOf<'forwardBlock' | 'returnBlock'>;

export function blockConflict(
  line: Line,
  direction: LineDirection,
  id?: string,
) {
  const block = line.block;
  if (!block) return null;
  if (block.kind === 'incoming')
    return direction === 'outbound' ? 'Erst die Einfahrt zurückblocken.' : null;
  if (
    direction === 'inbound' &&
    (block.kind === 'outgoing' || block.kind === 'forwarded') &&
    block.consistId === id &&
    !line.trains.length
  )
    return null;
  if (direction === 'inbound')
    return block.kind === 'sent' || block.kind === 'outgoing'
      ? 'Erst vorblocken.'
      : 'Ausfahrterlaubnis noch gebunden.';
  if (block.kind === 'permission' || block.consistId === id) return null;
  return block.kind !== 'forwarded'
    ? 'Erst vorblocken.'
    : 'Rückblock der nächsten Blockstelle abwarten.';
}

function manualLine(s: GameState, id: string) {
  const line = s.lineBlocks.find((l) => l.id === id);
  if (!line || s.interlockingMode !== 'manual')
    throw Error('Manueller Streckenblock erforderlich.');
  return line;
}

export function releasePermission(s: GameState, id: string) {
  const line = manualLine(s, id);
  const status = lineStatus(s, id);
  if (
    line.block?.kind !== 'permission' ||
    status.routeIds.length ||
    status.consistIds.length
  )
    throw Error('Erlaubnis nur ohne festgelegte Ausfahrt zurückgeben.');
  delete line.block;
  line.direction = line.trains.length ? 'outbound' : 'neutral';
  emit(s, `${lineDef(s.network, id).name}: Ausfahrterlaubnis zurückgegeben.`);
}

export function issuePermission(
  s: GameState,
  line: Line,
  direction: LineDirection,
) {
  manualLine(s, line.id);
  if (direction === 'inbound') {
    if (line.block?.kind === 'permission') releasePermission(s, line.id);
    return 'Für die Einfahrt dem einzelnen Zug zustimmen.';
  }
  if (line.block) throw Error('Blockhandlung noch offen.');
  line.block = { kind: 'permission' };
  line.direction = 'outbound';
  return `${lineDef(s.network, line.id).name}: Ausfahrterlaubnis für einen Zug erhalten.`;
}

function cleared(s: GameState, line: Line, consistId: string) {
  return !lineStatus(s, line.id).consistIds.includes(consistId);
}

export function blockAction(s: GameState, line: Line): Operation | undefined {
  const b = line.block;
  if (!b || b.kind === 'permission' || b.kind === 'forwarded') return;
  const consistId = b.consistId;
  if (b.kind === 'incoming') {
    if (lineStatus(s, line.id).consistIds.length) return;
    return { type: 'returnBlock', lineId: line.id, consistId };
  }
  if (b.kind === 'outgoing') {
    const edges = lineDef(s.network, line.id).edges;
    const parts = occupancy(s).filter((o) => o.consistId === consistId);
    if (!parts.length || parts.some((o) => !edges.includes(o.edgeId))) return;
  }
  return { type: 'forwardBlock', lineId: line.id, consistId };
}

function completeBlock(s: GameState, line: Line, command: Operation) {
  const forward = command.type === 'forwardBlock';
  const current = line.block;
  if (!current || current.kind === 'permission') return;
  const label = current.label;
  if (forward)
    line.block = { kind: 'forwarded', consistId: command.consistId, label };
  else {
    delete line.block;
    if (!line.trains.length && !lineStatus(s, line.id).routeIds.length)
      line.direction = 'neutral';
  }
  emit(
    s,
    `${lineDef(s.network, line.id).name}: ${label} ${forward ? 'vorgeblockt' : 'zurückgeblockt'}.`,
    'success',
  );
}

export function operateBlock(s: GameState, command: Operation) {
  const line = manualLine(s, command.lineId);
  const action = blockAction(s, line);
  if (action?.type !== command.type || action.consistId !== command.consistId)
    throw Error(
      'Blockhandlung nicht möglich. Zugschluss und Fahrtrichtung prüfen.',
    );
  completeBlock(s, line, action);
}

function detectDeparture(s: GameState, line: Line) {
  if (line.direction !== 'outbound') return;
  if (line.block && line.block.kind !== 'permission') return;
  if (
    !line.block &&
    !line.accepted.some((id) => !line.trains.some((t) => t.consistId === id))
  )
    return;
  const consistId = lineStatus(s, line.id).consistIds.find((id) =>
    s.consists.some((c) => c.id === id && c.movementMode === 'train'),
  );
  if (consistId)
    line.block = {
      kind: 'outgoing',
      consistId,
      label: trainName(s, consistId),
    };
}

function returned(s: GameState, line: Line, id: string) {
  if (line.trains.some((t) => t.consistId === id))
    return !sectionOccupants(s, line, 'outbound', 0).some(
      (t) => t.consistId === id,
    );
  return !line.accepted.includes(id) && cleared(s, line, id);
}

export function tickBlock(s: GameState, line: Line) {
  detectDeparture(s, line);
  if (s.interlockingMode === 'automatic') {
    if (line.block?.kind === 'permission') delete line.block;
    const action = blockAction(s, line);
    if (action) completeBlock(s, line, action);
  }
  if (
    line.block?.kind === 'forwarded' &&
    returned(s, line, line.block.consistId)
  )
    delete line.block;
  if (
    !line.block &&
    !line.trains.length &&
    line.direction !== 'neutral' &&
    (line.direction === 'outbound' || !line.offers.some((o) => o.granted)) &&
    lineStatus(s, line.id).state === 'free'
  )
    line.direction = 'neutral';
}
