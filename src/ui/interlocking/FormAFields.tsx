import type { Command, GameState } from '../../shared/types';
import { blockAction } from '../../simulation/block-form-a';
import { lineState, type LineStatus } from '../../simulation/line-blocks';
import { BlockApparatusFace } from './BlockApparatusFace';
import { BlockCrank, useBlockCrank } from './BlockPermissionControl';
import { useChangeSound } from '../sound/useSounds';

type Props = {
  state: GameState;
  line: LineStatus;
  neighbour: string;
  command: (command: Command) => void;
};
type Field = {
  label: string;
  state: string;
  blocked: boolean;
  action?: Command;
  guide?: string;
  title?: string;
};

function reception({ line, neighbour }: Props): Field {
  const open = line.operation?.kind === 'permission';
  const locked = !!line.routeIds.length || !!line.consistIds.length;
  const lineId = line.id;
  const available =
    !line.operation &&
    !line.offers.some((o) => o.granted) &&
    !line.trains.some((t) => t.direction === 'inbound');
  const field = {
    label: 'Empfang',
    blocked: !open,
    state: open ? 'hier' : 'gesperrt',
  };
  if (locked) return field;
  if (open)
    return {
      ...field,
      label: 'Zurückgeben',
      title: 'Ausfahrterlaubnis zurückgeben',
      action: { type: 'releasePermission', lineId },
    };
  if (!available) return field;
  return {
    ...field,
    title: 'Erlaubnis für Ausfahrt nach ' + neighbour + ' anfragen',
    guide: 'permission-outbound',
    action: { type: 'requestLinePermission', lineId, direction: 'outbound' },
  };
}

function grant({ line, neighbour }: Props): Field {
  const granted =
    line.offers.some((o) => o.granted) ||
    line.trains.some((t) => t.direction === 'inbound');
  const waiting = line.offers.filter((o) => !o.granted);
  const single = waiting.length === 1 && line.direction !== 'outbound';
  return {
    label: 'Abgabe',
    state: granted ? 'erteilt' : 'bereit',
    blocked: !granted,
    title: 'Einfahrt aus ' + neighbour + ' erlauben',
    action: single
      ? { type: 'grantDispatch', consistId: waiting[0].consistId }
      : undefined,
  };
}

function lock({ line, state }: Props): Field {
  const locked =
    line.operation?.kind === 'outgoing' ||
    line.operation?.kind === 'sent' ||
    (line.operation?.kind === 'permission' &&
      state.preparedRoutes.some(
        (p) =>
          line.routeIds.includes(p.reservation.id) &&
          state.network.signals.some(
            (sig) => sig.id === p.signalId && sig.enabled,
          ),
      ));
  return {
    label: 'Rückgabe­sperre',
    state: locked ? 'wirksam' : 'Ruhe',
    blocked: !locked,
  };
}

function blockLabel(line: LineStatus) {
  return line.operation && 'label' in line.operation
    ? line.operation.label
    : '';
}

function fields(props: Props): Field[] {
  const { state, line } = props;
  const action = blockAction(state, lineState(state, line.id));
  const forward = action?.type === 'forwardBlock';
  const back = action?.type === 'returnBlock';
  const who = blockLabel(line);
  const sent = line.operation?.kind === 'forwarded';
  const incoming = line.operation?.kind === 'incoming';
  return [
    {
      label: forward ? 'Vorblocken' : 'Anfangsfeld',
      blocked: sent,
      state: sent ? 'vorgeblockt' : forward ? 'vorblocken' : 'frei',
      action: forward ? action : undefined,
      title: 'Vorblocken · ' + who,
      guide: 'forwardBlock',
    },
    reception(props),
    lock(props),
    grant(props),
    {
      label: back ? 'Rückblocken' : 'Endfeld',
      blocked: incoming,
      state: back ? 'zurückblocken' : incoming ? 'besetzt' : 'frei',
      action: back ? action : undefined,
      title: 'Rückblocken · ' + who,
      guide: 'returnBlock',
    },
  ];
}

function Cell({ field, props }: { field: Field; props: Props }) {
  const { action, label, blocked, state, title, guide } = field;
  const active = props.state.interlockingMode === 'manual';
  return (
    <span className="form-a-cell">
      <BlockApparatusFace
        neighbour={props.neighbour}
        label={label}
        direction={props.neighbour}
        blocked={blocked}
        state={state}
      />
      {active && action && (
        <button
          type="button"
          className="form-a-action"
          data-guide={guide}
          title={title}
          aria-label={title}
          onClick={() => props.command(action)}
        />
      )}
    </span>
  );
}

export function FormAFields(props: Props) {
  const position = props.line.operation?.kind ?? props.line.direction;
  const turning = useBlockCrank(position);
  useChangeSound(position, 'crank', props.state.interlockingMode === 'manual');
  return (
    <>
      {fields(props).map((field, index) => (
        <Cell key={index} field={field} props={props} />
      ))}
      <span className="form-a-crank" data-cranking={turning}>
        <BlockCrank />
      </span>
    </>
  );
}
