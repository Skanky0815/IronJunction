import { blockAction } from '../../simulation/block-form-a';
import { inboundDepartureReason } from '../../simulation/line-arrival';
import { departurePrecedence } from '../../simulation/dispatching';
import { departures, serviceHold } from '../../simulation/service-dispatch';
import type { Command, GameState } from '../../shared/types';
import {
  neighbourOf,
  trainName,
  orderedDepartures,
} from '../../simulation/neighbours';
import {
  headSection,
  lineTrainEta,
  sectionCount,
} from '../../simulation/virtual-line';

type CommandFn = (c: Command) => void;

const clock = (time: number) => {
  const minutes = Math.floor((time % 86400) / 60);
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
};

function boxLines(state: GameState, boxId: string) {
  return state.network.lines
    .filter(
      (line) =>
        line.interlockingId === boxId &&
        state.network.portals.some((p) => p.lineId === line.id),
    )
    .map((line) => state.lineBlocks.find((l) => l.id === line.id)!)
    .filter(Boolean);
}

type Line = ReturnType<typeof boxLines>[number];

function offerState(
  state: GameState,
  line: Line,
  offer: Line['offers'][number],
) {
  if (!offer.granted) return ' · bittet um Zustimmung';
  const c = state.consists.find((x) => x.id === offer.consistId);
  const reason =
    c?.offstage &&
    (departurePrecedence(state, c.id, c.offstage) ??
      inboundDepartureReason(state, line, c));
  return ' · Zustimmung erteilt' + (reason ? ' · ' + reason : '');
}

function offerHint(granted: boolean) {
  return granted
    ? 'Die Zustimmung zurücknehmen, solange der Zug beim Nachbarn steht.'
    : 'Der Zug fährt beim Nachbarn ab, sobald der Streckenblock auf Einfahrt steht und der erste Abschnitt frei ist. Die Einfahrt in Falkenried stellst du weiterhin selbst.';
}

function OfferRows({ state, line, command }: LineProps) {
  return line.offers.map((o) => {
    const train = trainName(state, o.consistId);
    return (
      <li key={o.consistId} data-waiting={!o.granted}>
        <span>
          {train}
          <em>{offerState(state, line, o)}</em>
        </span>
        <button
          type="button"
          className="secondary compact"
          aria-label={`Zustimmung für ${train} ${o.granted ? 'zurücknehmen' : 'erteilen'}`}
          title={offerHint(o.granted)}
          onClick={() =>
            command({
              type: o.granted ? 'revokeDispatch' : 'grantDispatch',
              consistId: o.consistId,
            })
          }
        >
          {o.granted ? 'Zurücknehmen' : 'Zustimmen'}
        </button>
      </li>
    );
  });
}

function departureLabel(
  accepted: boolean,
  pending: boolean,
  type: Command['type'],
) {
  if (pending && type === 'offerService') return ' · noch nicht angefragt';
  if (accepted) return ' · angenommen';
  return pending ? ' · angemeldet' : ' · angefragt';
}

function outgoingTrips(state: GameState, line: Line) {
  const own = orderedDepartures(state, line.id).map((t) => ({
    ...t,
    request: { type: 'offerTransfer' as const, tripId: t.id },
  }));
  const services = departures(state, line.id).map((d) => ({
    id: d.consistId,
    consistId: d.consistId,
    offered: line.requests.includes(d.consistId),
    waitReason: serviceHold(state, line, d.consistId),
    request: { type: 'offerService' as const, ...d },
  }));
  return [...own, ...services];
}

type Rows = LineProps & { trips: ReturnType<typeof outgoingTrips> };
function DepartureRows({ state, line, command, trips }: Rows) {
  const name = neighbourOf(state.network, line.id).name;
  return trips.map((trip) => {
    const accepted = line.accepted.includes(trip.consistId);
    const train = trainName(state, trip.consistId);
    const pending = !accepted && !trip.offered;
    return (
      <li key={trip.id} data-waiting={!accepted}>
        <span>
          {train}
          <em>
            {departureLabel(accepted, pending, trip.request.type)}
            {!pending && trip.waitReason && ' · ' + trip.waitReason}
          </em>
        </span>
        {pending && (
          <button
            type="button"
            className="secondary compact"
            data-guide={`offer-${trip.consistId}`}
            aria-label={`${train} bei ${name} anfragen`}
            onClick={() => command(trip.request)}
          >
            Anfragen
          </button>
        )}
      </li>
    );
  });
}

function TrainRows({ state, line }: Omit<LineProps, 'command'>) {
  const count = sectionCount(state, line.id);
  return line.trains.map((t) => {
    const section = Math.max(0, headSection(state, line.id, t)) + 1;
    const shown = t.direction === 'inbound' ? section : count - section + 1;
    const way = t.direction === 'inbound' ? 'kommt' : 'fährt hin';
    return (
      <li key={t.consistId}>
        <span>
          {trainName(state, t.consistId)}
          <em>
            {` · ${way}, Abschnitt ${shown}/${count}, an ${clock(lineTrainEta(state, line.id, t))}`}
          </em>
        </span>
      </li>
    );
  });
}

function ArrivalRows({ state, line }: Omit<LineProps, 'command'>) {
  return line.arrivals
    .filter((a) => a.until > state.time)
    .map((a) => (
      <li key={a.label}>
        <span>
          {a.label}
          <em> · angekommen</em>
        </span>
      </li>
    ));
}

type LineProps = { state: GameState; line: Line; command: CommandFn };

function BlockNotice({ state, line }: Omit<LineProps, 'command'>) {
  const block = line.block;
  if (!block) return null;
  if (block.kind === 'permission')
    return <p>Ausfahrterlaubnis für einen Zug</p>;
  const action = blockAction(state, line);
  const name = block.label;
  if (action)
    return (
      <p>
        {name} ·{' '}
        {action.type === 'returnBlock'
          ? 'Am Endfeld rückblocken'
          : 'Am Anfangsfeld vorblocken'}
      </p>
    );
  if (block.kind === 'forwarded')
    return <p>{name} · Vorgeblockt, Rückblock abwarten</p>;
  return <p>{name} · Zugschluss abwarten</p>;
}

function idle(line: Line) {
  return !line.offers.length && !line.trains.length && !line.arrivals.length;
}

function IdleLine({ line }: { line: Line }) {
  if (line.block) return null;
  return (
    <p className="shunt-permit-empty">
      {line.direction === 'neutral'
        ? 'Grundstellung · keine Erlaubnis'
        : 'Keine Anfrage, kein Zug.'}
    </p>
  );
}

function LineSection({ state, line, command }: LineProps) {
  const name = neighbourOf(state.network, line.id).name;
  const trips =
    state.interlockingMode === 'manual' ? outgoingTrips(state, line) : [];
  const empty = !trips.length && idle(line);
  return (
    <section
      className="shunt-permits line-dispatch"
      aria-label={`Strecke ${name}`}
      data-testid={`line-dispatch-${line.id}`}
    >
      <h3>Strecke {name}</h3>
      <BlockNotice state={state} line={line} />
      {empty ? (
        <IdleLine line={line} />
      ) : (
        <ul>
          <OfferRows {...{ state, line, command }} />
          <DepartureRows {...{ state, line, command, trips }} />
          <TrainRows {...{ state, line }} />
          <ArrivalRows {...{ state, line }} />
        </ul>
      )}
    </section>
  );
}

export function LineDispatch({
  state,
  boxId,
  command,
}: {
  state: GameState;
  boxId: string;
  command: CommandFn;
}) {
  return boxLines(state, boxId).map((line) => (
    <LineSection key={line.id} {...{ state, line, command }} />
  ));
}
