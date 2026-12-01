import type { Command, GameState, Interlocking } from '../shared/types';
import { LINES, lineStatus } from '../simulation/line-blocks';
import type { LineId } from '../simulation/line-blocks';
import { interlockingConfiguration } from '../simulation/interlocking-system';
import { blockReports, trackBlocks } from '../simulation/blocks';
import {
  blockShortLabel,
  occupantsLabel,
  routeLabel,
} from '../simulation/labels';

const STATE_TEXT = {
  free: 'frei',
  reserved: 'reserviert',
  occupied: 'besetzt',
} as const;

// Track occupancy display of the selected interlocking: one lamp per block
// that touches its points or signals. Derived from the snapshot only; it
// never changes a reservation.
const LINE_STATE_TEXT = {
  free: 'frei',
  reserved: 'vorgeblockt',
  occupied: 'besetzt',
  returning: 'Rückblock ausstehend',
} as const;
// Line block field (#2): permission direction, state, train and Rückblock.
function LineBlockField({
  state,
  id,
  command,
  onHover,
}: {
  state: GameState;
  id: LineId;
  command: (c: Command) => void;
  onHover: (blockId: string | null) => void;
}) {
  const line = lineStatus(state, id),
    outbound = line.direction === 'outbound';
  const rest = line.returning
    ? Math.max(0, Math.ceil(line.returning.releaseAt - state.time))
    : 0;
  const lamp =
    line.state === 'free'
      ? 'free'
      : line.state === 'reserved'
        ? 'reserved'
        : 'occupied';
  const trains = line.returning ? [line.returning.consistId] : line.consistIds;
  const detail = [
    `${LINES[id].name}: ${LINE_STATE_TEXT[line.state]}`,
    `Erlaubnis: ${outbound ? `Ausfahrt nach ${LINES[id].neighbour}` : `Einfahrt aus ${LINES[id].neighbour}`}`,
    trains.length ? `Zug: ${occupantsLabel(state, trains)}` : null,
    line.returning
      ? `Rückblock in ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`
      : null,
  ]
    .filter(Boolean)
    .join(' · ');
  return (
    <span
      className={`line-block track-lamp is-${lamp}`}
      data-testid={`line-block-${id}`}
      data-state={line.state}
      data-direction={line.direction}
      title={detail}
      onPointerEnter={() => onHover(line.block.id)}
      onPointerLeave={() => onHover(null)}
    >
      <i aria-hidden="true" />
      {outbound ? '⇢' : '⇠'} {LINES[id].neighbour}
      {line.returning && (
        <small>
          {Math.floor(rest / 60)}:{String(rest % 60).padStart(2, '0')}
        </small>
      )}
      <button
        type="button"
        className="line-permission"
        aria-label={`Erlaubnis für ${outbound ? 'Einfahrt aus' : 'Ausfahrt nach'} ${LINES[id].neighbour} anfragen`}
        title="Erlaubnis beim Nachbarbahnhof anfragen (wird derzeit immer erteilt, wenn die Strecke frei ist)"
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
    </span>
  );
}
export function TrackDetection({
  state,
  box,
  command,
  onHover,
}: {
  state: GameState;
  box: Interlocking;
  command: (c: Command) => void;
  onHover: (blockId: string | null) => void;
}) {
  const config = interlockingConfiguration(state.network, box.id);
  if (!config) return null;
  const edges = new Set([
    ...config.switches.flatMap((sw) => [sw.stem, ...sw.branches]),
    ...config.signals.map((sig) => sig.position.edgeId),
  ]);
  const all = trackBlocks(state.network);
  const local = all.filter((block) =>
    block.kind === 'switch'
      ? config.switches.some((sw) => block.id === `block-${sw.id}`)
      : block.ranges.some((r) => edges.has(r.edgeId)),
  );
  const reports = blockReports(state, local);
  return (
    <section
      className="track-detection"
      aria-label="Gleisfreimeldung"
      data-testid="track-detection"
    >
      <span className="track-detection-title">Freimeldung</span>
      <div className="track-lamps">
        {(Object.keys(LINES) as LineId[])
          .filter(
            (id) =>
              LINES[id].interlockingId === box.id &&
              state.network.edges[LINES[id].edgeId],
          )
          .map((id) => (
            <LineBlockField
              key={id}
              state={state}
              id={id}
              command={command}
              onHover={onHover}
            />
          ))}
        {reports.map((report) => {
          const label = blockShortLabel(state.network, report.block, all);
          const detail = [
            `${report.block.name}: ${STATE_TEXT[report.state]}`,
            report.occupants.length
              ? `Belegt durch ${occupantsLabel(state, report.occupants)}`
              : null,
            ...report.routes.map((r) => `Fahrstraße ${routeLabel(state, r)}`),
          ]
            .filter(Boolean)
            .join(' · ');
          return (
            <span
              key={report.block.id}
              className={`track-lamp is-${report.state}`}
              data-block={report.block.id}
              data-state={report.state}
              title={detail}
              aria-label={detail}
              role="img"
              tabIndex={0}
              onPointerEnter={() => onHover(report.block.id)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(report.block.id)}
              onBlur={() => onHover(null)}
            >
              <i aria-hidden="true" />
              {label}
            </span>
          );
        })}
      </div>
    </section>
  );
}
