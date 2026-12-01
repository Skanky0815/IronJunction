import type { GameState, Interlocking } from '../shared/types';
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
export function TrackDetection({
  state,
  box,
  onHover,
}: {
  state: GameState;
  box: Interlocking;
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
