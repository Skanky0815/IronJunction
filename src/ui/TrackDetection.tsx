import type { Command, GameState, Interlocking } from '../shared/types';
import { LINES } from '../simulation/line-blocks';
import type { LineId } from '../simulation/line-blocks';
import { LineBlockField } from './interlocking/LineBlockField';
import { BlockPostField } from './interlocking/BlockPostField';
import { hoverHandlers } from './interlocking/hover';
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

type BlockReport = ReturnType<typeof blockReports>[number];
type TrackBlock = ReturnType<typeof trackBlocks>[number];

function lampDetail(state: GameState, report: BlockReport) {
  return [
    `${report.block.name}: ${STATE_TEXT[report.state]}`,
    report.occupants.length
      ? `Belegt durch ${occupantsLabel(state, report.occupants)}`
      : null,
    ...report.routes.map((r) => `Fahrstraße ${routeLabel(state, r)}`),
  ]
    .filter(Boolean)
    .join(' · ');
}

type LampProps = {
  state: GameState;
  report: BlockReport;
  all: TrackBlock[];
  onHover: (blockId: string | null) => void;
};

function TrackLamp({ state, report, all, onHover }: LampProps) {
  const label = blockShortLabel(state.network, report.block, all);
  const detail = lampDetail(state, report);
  return (
    <span
      className={`track-lamp is-${report.state}`}
      data-block={report.block.id}
      data-state={report.state}
      title={detail}
      aria-label={detail}
      role="img"
      tabIndex={0}
      {...hoverHandlers(
        () => onHover(report.block.id),
        () => onHover(null),
      )}
    >
      <i aria-hidden="true" />
      {label}
    </span>
  );
}

function localBlocks(state: GameState, box: Interlocking) {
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
  return { all, local };
}

function LineBlockFields({
  state,
  box,
  command,
  onHover,
}: TrackDetectionProps) {
  const ids = (Object.keys(LINES) as LineId[]).filter(
    (id) =>
      LINES[id].interlockingId === box.id &&
      state.network.edges[LINES[id].edgeId],
  );
  return ids.map((id) => (
    <LineBlockField
      key={id}
      state={state}
      id={id}
      command={command}
      onHover={onHover}
    />
  ));
}

type TrackDetectionProps = {
  state: GameState;
  box: Interlocking;
  command: (c: Command) => void;
  onHover: (blockId: string | null) => void;
};

export function TrackDetection(props: TrackDetectionProps) {
  const { state, box, onHover } = props;
  const blocks = localBlocks(state, box);
  if (!blocks) return null;
  const reports = blockReports(state, blocks.local);
  return (
    <section
      className="track-detection"
      aria-label="Gleisfreimeldung"
      data-testid="track-detection"
    >
      <span className="track-detection-title">Freimeldung</span>
      <div className="track-lamps">
        <LineBlockFields {...props} />
        <BlockPostField state={state} box={box} command={props.command} />
        {reports.map((report) => (
          <TrackLamp
            key={report.block.id}
            state={state}
            report={report}
            all={blocks.all}
            onHover={onHover}
          />
        ))}
      </div>
    </section>
  );
}
