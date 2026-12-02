import type {
  Command,
  Consist,
  FreightTraffic,
  GameState,
} from '../../shared/types';
import { readyReason } from '../../simulation/freight';
import { occupancy } from '../../simulation/track';

type CommandFn = (c: Command) => void;

export function IncomingWagons({
  state,
  f,
}: {
  state: GameState;
  f: FreightTraffic;
}) {
  return (
    <>
      <div className="section-title">
        GEBRACHTE WAGEN<span>{f.incomingIds.length}</span>
      </div>
      <ul className="freight-wagons">
        {f.incomingIds.map((id) => (
          <li key={id}>
            <b>{state.vehicles[id].number}</b>
            <span>{state.vehicles[id].destination}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function FreightCandidate({
  state,
  c,
  command,
}: {
  state: GameState;
  c: Consist;
  command: CommandFn;
}) {
  const reason = readyReason(state, c);
  const edge = occupancy(state).find((o) => o.consistId === c.id)?.edgeId;
  return (
    <section className="freight-candidate">
      <b>
        {c.id} · {c.vehicleIds.length} Wagen
      </b>
      <p>{edge && state.network.edges[edge].name}</p>
      <button
        className="primary full"
        disabled={!!reason}
        title={reason ?? 'Die Übergabelok holt diesen Zug ab'}
        onClick={() => command({ type: 'readyFreight', consistId: c.id })}
      >
        Zug {c.id} zur Abholung melden
      </button>
      {reason && <small>{reason}</small>}
    </section>
  );
}

export function ReadyTrainCandidates({
  state,
  command,
}: {
  state: GameState;
  command: CommandFn;
}) {
  const candidates = state.consists.filter(
    (c) =>
      !c.offstage &&
      c.vehicleIds.every((id) => state.vehicles[id].kind === 'wagon'),
  );
  return (
    <>
      <h3>Fertigen Zug melden</h3>
      <p className="subtle">
        Erledigte Wagenaufträge auf einem freien Übergabegleis zusammenstellen,
        nach dem Halt die T3 abkuppeln und aus dem Gleis fahren. Mindestens 90 m
        Abstand zu beiden Gleisenden lassen.
      </p>
      {candidates.map((c) => (
        <FreightCandidate key={c.id} state={state} c={c} command={command} />
      ))}
    </>
  );
}
