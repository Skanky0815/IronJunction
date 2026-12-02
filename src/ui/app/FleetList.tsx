import { ChevronRight, TrainFront, Truck } from 'lucide-react';
import type { Vehicle } from '../../shared/types';
import type { AppCtx } from './derive';
import { locomotiveName, wagonVariant } from './derive';

function FleetEntry({ ctx, v }: { ctx: AppCtx; v: Vehicle }) {
  return (
    <button onClick={() => ctx.ui.select({ kind: 'vehicle', id: v.id })}>
      <span className={`fleet-icon ${v.kind}`}>
        {v.kind === 'locomotive' ? (
          <TrainFront size={20} />
        ) : (
          <Truck size={20} />
        )}
      </span>
      <span>
        <b>
          {v.kind === 'locomotive'
            ? locomotiveName(v)
            : v.number.replace(/^K\.P\.E\.V\.\s*/, '')}
        </b>
        <small>
          {v.kind === 'locomotive' ? v.number : v.model + wagonVariant(v)}
        </small>
      </span>
      <ChevronRight size={14} />
    </button>
  );
}

export function FleetList({ ctx }: { ctx: AppCtx }) {
  const { vehicles } = ctx.state;
  return (
    <div className="panel-content">
      <h2>
        Dein Fahrzeugpark{' '}
        <span className="muted">
          {String(Object.keys(vehicles).length).padStart(2, '0')}
        </span>
      </h2>
      <p className="panel-description">
        Lokomotiven und Wagen im Betriebsdienst.
      </p>
      <div className="fleet-list">
        {Object.values(vehicles).map((v) => (
          <FleetEntry key={v.id} ctx={ctx} v={v} />
        ))}
      </div>
    </div>
  );
}
