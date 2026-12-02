import type { Command, GameState } from '../../shared/types';
import { LINES, lineStatus } from '../../simulation/line-blocks';
import type { LineId } from '../../simulation/line-blocks';
import { occupantsLabel } from '../../simulation/labels';
import { NEIGHBOURS, neighbourLoad } from '../../simulation/neighbours';

const LINE_STATE_TEXT = {
  free: 'frei',
  reserved: 'vorgeblockt',
  occupied: 'besetzt',
  returning: 'Rückblock ausstehend',
} as const;

type LineStatus = ReturnType<typeof lineStatus>;
type CommandFn = (c: Command) => void;

const clock = (rest: number) =>
  `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`;

function lineLamp(line: LineStatus) {
  if (line.state === 'free') return 'free';
  return line.state === 'reserved' ? 'reserved' : 'occupied';
}

function neighbourText(state: GameState, id: LineId) {
  const line = state.lineBlocks.find((l) => l.id === id)!;
  const n = NEIGHBOURS[id];
  return `${n.name}: ${neighbourLoad(line, state.time)}/${n.tracks} Gleise belegt`;
}

function lineDetail(
  state: GameState,
  id: LineId,
  line: LineStatus,
  rest: number,
) {
  const outbound = line.direction === 'outbound';
  const trains = line.returning ? [line.returning.consistId] : line.consistIds;
  return [
    `${LINES[id].name}: ${LINE_STATE_TEXT[line.state]}`,
    `Erlaubnis: ${outbound ? `Ausfahrt nach ${LINES[id].neighbour}` : `Einfahrt aus ${LINES[id].neighbour}`}`,
    trains.length ? `Zug: ${occupantsLabel(state, trains)}` : null,
    line.returning ? `Rückblock in ${clock(rest)}` : null,
    neighbourText(state, id),
  ]
    .filter(Boolean)
    .join(' · ');
}

function LinePermissionButton({
  id,
  line,
  command,
}: {
  id: LineId;
  line: LineStatus;
  command: CommandFn;
}) {
  const outbound = line.direction === 'outbound';
  return (
    <button
      type="button"
      className="line-permission"
      aria-label={`Erlaubnis für ${outbound ? 'Einfahrt aus' : 'Ausfahrt nach'} ${LINES[id].neighbour} anfragen`}
      title="Erlaubnis beim Nachbarbahnhof anfragen (wird erteilt, wenn die Strecke frei ist; Züge nimmt der Nachbar nur mit freiem Gleis an)"
      disabled={line.state !== 'free'}
      onClick={() =>
        command({
          type: 'requestLinePermission',
          lineId: id,
          direction: outbound ? 'inbound' : 'outbound',
        })
      }
    >
      ⇄
    </button>
  );
}

function returnRest(state: GameState, line: LineStatus) {
  return line.returning
    ? Math.max(0, Math.ceil(line.returning.releaseAt - state.time))
    : 0;
}

function ReturnClock({ rest }: { rest: number }) {
  return (
    <small>
      {Math.floor(rest / 60)}:{String(rest % 60).padStart(2, '0')}
    </small>
  );
}

export function LineBlockField({
  state,
  id,
  command,
  onHover,
}: {
  state: GameState;
  id: LineId;
  command: CommandFn;
  onHover: (blockId: string | null) => void;
}) {
  const line = lineStatus(state, id);
  const rest = returnRest(state, line);
  return (
    <span
      className={`line-block track-lamp is-${lineLamp(line)}`}
      data-testid={`line-block-${id}`}
      data-state={line.state}
      data-direction={line.direction}
      title={lineDetail(state, id, line, rest)}
      onPointerEnter={() => onHover(line.block.id)}
      onPointerLeave={() => onHover(null)}
    >
      <i aria-hidden="true" />
      {line.direction === 'outbound' ? '⇢' : '⇠'} {LINES[id].neighbour}
      {line.returning && <ReturnClock rest={rest} />}
      <LinePermissionButton id={id} line={line} command={command} />
    </span>
  );
}
