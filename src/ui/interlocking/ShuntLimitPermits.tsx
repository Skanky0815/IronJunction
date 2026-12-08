import type { Command, GameState, StopMarker } from '../../shared/types';
import {
  boxShuntLimits,
  shuntLimitCandidates,
} from '../../simulation/shunt-permits';

type Row = ReturnType<typeof shuntLimitCandidates>[number];
type RowProps = {
  row: Row;
  marker: StopMarker;
  command: (c: Command) => void;
};

function PermitRow({ row, marker, command }: RowProps) {
  const action = row.granted ? 'Freigabe zurücknehmen' : 'Rangieren freigeben';
  return (
    <li data-waiting={row.waiting}>
      <span>
        {row.name}
        {row.waiting && <em> · wartet auf Freigabe</em>}
      </span>
      <button
        type="button"
        className="secondary compact"
        aria-pressed={row.granted}
        aria-label={`${action}: ${row.name} über ${marker.name}`}
        onClick={() =>
          command({
            type: 'shuntPermit',
            consistId: row.consistId,
            markerId: marker.id,
            granted: !row.granted,
          })
        }
      >
        {row.granted ? 'Freigegeben' : 'Freigeben'}
      </button>
    </li>
  );
}

function LimitRows(props: Omit<RowProps, 'row'> & { state: GameState }) {
  const rows = shuntLimitCandidates(props.state, props.marker.id);
  if (!rows.length)
    return <p className="shunt-permit-empty">Kein Verband am Rangierhalt.</p>;
  return (
    <ul>
      {rows.map((row) => (
        <PermitRow key={row.consistId} row={row} {...props} />
      ))}
    </ul>
  );
}

export function ShuntLimitPermits({
  state,
  boxId,
  command,
}: {
  state: GameState;
  boxId: string;
  command: (c: Command) => void;
}) {
  return boxShuntLimits(state, boxId).map((marker) => (
    <section
      key={marker.id}
      className="shunt-permits"
      aria-label={`Rangieren über ${marker.name}`}
    >
      <h3>Rangierhalt {marker.id}</h3>
      <LimitRows state={state} marker={marker} command={command} />
    </section>
  ));
}
