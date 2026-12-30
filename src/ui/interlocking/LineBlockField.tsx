import { FormAFields } from './FormAFields';
import type { Command, GameState } from '../../shared/types';
import { lineDef, lineRoutes, lineStatus } from '../../simulation/line-blocks';
import type { LineId } from '../../simulation/line-blocks';
import { occupantsLabel } from '../../simulation/labels';
import {
  lineLabel,
  neighbourLoad,
  neighbourOf,
  trainName,
} from '../../simulation/neighbours';
import {
  headSection,
  lineTrainEta,
  sectionCount,
} from '../../simulation/virtual-line';

const LINE_STATE_TEXT = {
  free: 'frei',
  pending: 'Blockhandlung ausstehend',
  reserved: 'Fahrstraße festgelegt',
  occupied: 'besetzt',
  line: 'Züge auf der Strecke',
} as const;

type LineStatus = ReturnType<typeof lineStatus>;
type CommandFn = (c: Command) => void;

const clock = (time: number) => {
  const minutes = Math.floor((time % 86400) / 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
};

function lineLamp(line: LineStatus) {
  if (line.state === 'free') return 'free';
  return line.state === 'reserved' ? 'reserved' : 'occupied';
}

function neighbourText(state: GameState, id: LineId) {
  const line = state.lineBlocks.find((l) => l.id === id)!;
  const n = neighbourOf(state.network, id);
  return `${n.name}: ${neighbourLoad(line, state.time)}/${n.tracks} Gleise belegt`;
}

function trainText(state: GameState, id: LineId, line: LineStatus) {
  const count = sectionCount(state, id);
  return line.trains.map((t) => {
    const section = Math.max(0, headSection(state, id, t)) + 1;
    const shown = t.direction === 'inbound' ? section : count - section + 1;
    return `${trainName(state, t.consistId)} Abschnitt ${shown}/${count}, an ${clock(lineTrainEta(state, id, t))}`;
  });
}

function lineDetail(state: GameState, id: LineId, line: LineStatus) {
  const outbound = line.direction === 'outbound';
  return [
    `${lineDef(state.network, id).name}: ${LINE_STATE_TEXT[line.state]}`,
    line.direction === 'neutral'
      ? 'Grundstellung · keine Erlaubnis'
      : `Richtung: ${outbound ? 'Ausfahrt nach' : 'Einfahrt aus'} ${lineLabel(state.network, id)}`,
    line.consistIds.length
      ? `Zug: ${occupantsLabel(state, line.consistIds)}`
      : null,
    ...lineRoutes(state, line).map((route) => `Fahrstraße: ${route}`),
    ...trainText(state, id, line),
    neighbourText(state, id),
  ]
    .filter(Boolean)
    .join(' · ');
}

type PermissionProps = {
  state: GameState;
  neighbour: string;
  line: LineStatus;
  command: CommandFn;
};

type FieldProps = {
  apparatus?: boolean;
  state: GameState;
  id: LineId;
  command: CommandFn;
  onHover: (blockId: string | null) => void;
};

type ContentProps = PermissionProps & { apparatus: boolean };

function FieldContent({ apparatus, ...props }: ContentProps) {
  const { neighbour, line } = props;
  return (
    <>
      {!apparatus && <i aria-hidden="true" />}
      {apparatus ? (
        <FormAFields {...props} />
      ) : (
        <span>
          {line.direction === 'neutral'
            ? '–'
            : line.direction === 'outbound'
              ? '⇢'
              : '⇠'}{' '}
          {neighbour}
        </span>
      )}
      {line.trains.length > 0 && <small>{line.trains.length}</small>}
    </>
  );
}

export function LineBlockField({
  state,
  id,
  command,
  onHover,
  apparatus = false,
}: FieldProps) {
  const line = lineStatus(state, id);
  const neighbour = lineLabel(state.network, id);
  return (
    <span
      className={`${apparatus ? 'block-apparatus-field' : 'line-block track-lamp'} is-${lineLamp(line)}`}
      data-testid={`line-block-${id}${apparatus ? '' : '-summary'}`}
      data-state={line.state}
      data-direction={line.direction}
      data-track={lineDef(state.network, id).track}
      title={lineDetail(state, id, line)}
      onPointerEnter={() => onHover(line.block.id)}
      onPointerLeave={() => onHover(null)}
    >
      <FieldContent {...{ state, neighbour, line, command, apparatus }} />
    </span>
  );
}
