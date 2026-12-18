import { useState } from 'react';
import { Dialog } from '../common/Dialog';
import type { AppCtx } from '../app/derive';
import {
  lineOverview,
  type OverviewLine,
  type OverviewTrain,
} from './line-overview-view';
import { LineOverviewMap, type LineFocus } from './LineOverviewMap';
import { TrainDetail } from './TrainDetail';
import { StationDetail } from './StationDetail';

function Legend() {
  return (
    <p className="line-legend">
      <span className="line-train is-running">▶ fährt</span>
      <span className="line-train is-waiting">
        <i className="line-train-halt" aria-hidden="true" />
        wartet am Signal
      </span>
      <span>Striche trennen die Blockabschnitte</span>
    </p>
  );
}

function Hint() {
  return (
    <p className="line-detail-hint">
      Wähle einen Zug für Details zu Laufweg und Wagen. Klicke einen Bahnhof an,
      um den Verkehr und verfügbare Lagerbestände zu sehen.
    </p>
  );
}

function Detail(props: {
  ctx: AppCtx;
  lines: OverviewLine[];
  train: string | null;
  station: string | null;
}) {
  const { ctx, lines } = props;
  const trains = lines.flatMap((l) => [...l.trains, ...l.offers]);
  const train = trains.find((t) => t.consistId === props.train);
  const line = lines.find((l) => l.neighbourId === props.station);
  if (train) return <TrainDetail state={ctx.state} train={train} />;
  if (line) return <StationDetail ctx={ctx} line={line} />;
  return <Hint />;
}

function useLineFocus(ctx: AppCtx): LineFocus {
  const { linePick, setLinePick } = ctx.ui.panels;
  const [hovered, hover] = useState<string | null>(null);
  const pickedTrain = linePick?.kind === 'train' ? linePick.id : null;
  return {
    hover,
    toggle: (id) =>
      setLinePick(pickedTrain === id ? null : { kind: 'train', id }),
    pickStation: (id) => setLinePick({ kind: 'station', id }),
    active: hovered ?? pickedTrain,
    station: linePick?.kind === 'station' ? linePick.id : null,
  };
}

function trainOf(focus: LineFocus, trains: OverviewTrain[]) {
  return trains.some((t) => t.consistId === focus.active) ? focus.active : null;
}

export function LineOverviewDialog({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  const focus = useLineFocus(ctx);
  if (panels.serviceDialog !== 'line') return null;
  const lines = lineOverview(ctx.state);
  const train = trainOf(
    focus,
    lines.flatMap((l) => [...l.trains, ...l.offers]),
  );
  return (
    <Dialog
      label="Streckenübersicht"
      title="Streckenübersicht"
      size="large"
      belowHeader
      className="service-dialog line-overview-dialog"
      onClose={() => panels.setServiceDialog(null)}
    >
      <LineOverviewMap
        home={ctx.state.network.stations?.[0]?.name ?? 'Bahnhof'}
        lines={lines}
        focus={focus}
      />
      <Legend />
      <section className="line-detail" aria-label="Details" aria-live="polite">
        <Detail ctx={ctx} lines={lines} train={train} station={focus.station} />
      </section>
    </Dialog>
  );
}
