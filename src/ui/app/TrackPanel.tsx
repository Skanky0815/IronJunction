import { primaryLocomotive } from '../../simulation/station-stock';
import { TrainFront } from 'lucide-react';
import type { TrackEdge } from '../../shared/types';
import { occupancy } from '../../simulation/track';
import { TRACK_GAUGE } from '../../simulation/trackwork';
import type { AppCtx } from './derive';

type Props = { ctx: AppCtx; edge: TrackEdge };

function GeometrySpecs({ edge }: { edge: TrackEdge }) {
  return (
    <>
      <div>
        <dt>Gleislänge</dt>
        <dd>{edge.geometry.length.toFixed(1)} m</dd>
      </div>
      <div>
        <dt>Geschwindigkeitslimit</dt>
        <dd>{edge.speedLimit * 3.6} km/h</dd>
      </div>
      <div>
        <dt>Kurvenradius (min.)</dt>
        <dd>
          {edge.geometry.minRadius === null
            ? 'Gerade'
            : `${edge.geometry.minRadius.toFixed(1)} m`}
        </dd>
      </div>
      <div>
        <dt>Kurvensegmente</dt>
        <dd>{edge.geometry.segments.length}</dd>
      </div>
    </>
  );
}

function TrackSpecs({ ctx, edge }: Props) {
  const occupants = new Set(
    occupancy(ctx.state)
      .filter((o) => o.edgeId === edge.id)
      .map((o) => o.vehicleId),
  ).size;
  return (
    <dl className="specs">
      <GeometrySpecs edge={edge} />
      <div>
        <dt>Spurweite</dt>
        <dd>{TRACK_GAUGE.toFixed(3)} m</dd>
      </div>
      <div>
        <dt>Belegung</dt>
        <dd>{occupants} Fahrzeuge</dd>
      </div>
    </dl>
  );
}

export function TrackPanel({ ctx, edge }: Props) {
  const id = primaryLocomotive(ctx.state);
  return (
    <div className="panel-content">
      <span className="type-pill">GLEISINSPEKTOR</span>
      <h2>{edge.name}</h2>
      <TrackSpecs ctx={ctx} edge={edge} />
      {id && (
        <button
          className="secondary full"
          onClick={() => ctx.ui.select({ kind: 'vehicle', id })}
        >
          <TrainFront size={15} />
          Lokomotive auswählen
        </button>
      )}
    </div>
  );
}
