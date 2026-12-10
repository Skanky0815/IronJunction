import type { Command, GameState } from '../../shared/types';
import { lineDef, lineStatus } from '../../simulation/line-blocks';
import type { LineId } from '../../simulation/line-blocks';
import { occupantsLabel } from '../../simulation/labels';
import {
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
  reserved: 'vorgeblockt',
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
    `Erlaubnis: ${outbound ? 'Ausfahrt nach' : 'Einfahrt aus'} ${neighbourOf(state.network, id).name}`,
    line.consistIds.length
      ? `Zug: ${occupantsLabel(state, line.consistIds)}`
      : null,
    ...trainText(state, id, line),
    neighbourText(state, id),
  ]
    .filter(Boolean)
    .join(' · ');
}

type PermissionProps = {
  id: LineId;
  neighbour: string;
  line: LineStatus;
  command: CommandFn;
};

function LinePermissionButton({
  id,
  neighbour,
  line,
  command,
}: PermissionProps) {
  const outbound = line.direction === 'outbound';
  return (
    <button
      type="button"
      className="line-permission"
      aria-label={`Erlaubnis für ${outbound ? 'Einfahrt aus' : 'Ausfahrt nach'} ${neighbour} anfragen`}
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

function OfferButtons({
  state,
  line,
  command,
}: {
  state: GameState;
  line: LineStatus;
  command: CommandFn;
}) {
  return line.offers
    .filter((o) => !o.granted)
    .map((o) => {
      const train = trainName(state, o.consistId);
      return (
        <button
          key={o.consistId}
          type="button"
          className="line-offer"
          aria-label={`Zustimmung für ${train} erteilen`}
          title={`${train} wird angeboten. Zustimmen heißt: Der Zug darf abfahren, sobald die Strecke frei ist; die Einfahrt in Falkenried stellst du weiter selbst.`}
          onClick={() =>
            command({ type: 'grantDispatch', consistId: o.consistId })
          }
        >
          {train} ✓
        </button>
      );
    });
}

type FieldProps = {
  state: GameState;
  id: LineId;
  command: CommandFn;
  onHover: (blockId: string | null) => void;
};

export function LineBlockField({ state, id, command, onHover }: FieldProps) {
  const line = lineStatus(state, id);
  const neighbour = neighbourOf(state.network, id).name;
  return (
    <span
      className={`line-block track-lamp is-${lineLamp(line)}`}
      data-testid={`line-block-${id}`}
      data-state={line.state}
      data-direction={line.direction}
      title={lineDetail(state, id, line)}
      onPointerEnter={() => onHover(line.block.id)}
      onPointerLeave={() => onHover(null)}
    >
      <i aria-hidden="true" />
      {line.direction === 'outbound' ? '⇢' : '⇠'} {neighbour}
      {line.trains.length > 0 && <small>{line.trains.length}</small>}
      <OfferButtons {...{ state, line, command }} />
      <LinePermissionButton {...{ id, neighbour, line, command }} />
    </span>
  );
}
