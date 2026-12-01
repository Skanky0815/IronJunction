import { Scissors, TrainFront, Truck } from 'lucide-react';
import { consistLength } from '../../simulation/track';
import type { VehicleProps } from './derive';

const shortName = (id: string) =>
  id === 'g8-01' ? 'G 8.1' : id === 't11-01' ? 'T 11' : 'T 3';

function SplitHere({
  ctx,
  consist,
  i,
}: Omit<VehicleProps, 'vehicle'> & { i: number }) {
  const { automatic, handling, reservation } = ctx.sel;
  return (
    <button
      className="split-button"
      title={`Nach Fahrzeug ${i + 1} trennen`}
      aria-label={`Nach Fahrzeug ${i + 1} trennen`}
      disabled={
        automatic || handling || consist.target !== null || !!reservation
      }
      onClick={() =>
        ctx.command({ type: 'split', consistId: consist.id, after: i + 1 })
      }
    >
      <Scissors size={10} />
      Hier trennen
    </button>
  );
}

function EntryLabel({
  ctx,
  id,
  i,
}: {
  ctx: VehicleProps['ctx'];
  id: string;
  i: number;
}) {
  const entry = ctx.state.vehicles[id];
  return (
    <>
      <span className="list-index">{String(i + 1).padStart(2, '0')}</span>
      {entry.kind === 'locomotive' ? (
        <TrainFront size={15} />
      ) : (
        <Truck size={15} />
      )}
      <span>
        {entry.kind === 'locomotive'
          ? shortName(id)
          : id.replace('wagen-', 'Wagen ')}
      </span>
      <small>{entry.length} m</small>
    </>
  );
}

function ConsistEntry({
  ctx,
  vehicle,
  consist,
  id,
  i,
}: VehicleProps & { id: string; i: number }) {
  return (
    <div>
      <button
        className={id === vehicle.id ? 'selected' : ''}
        onClick={() => ctx.ui.select({ kind: 'vehicle', id })}
      >
        <EntryLabel ctx={ctx} id={id} i={i} />
      </button>
      {i < consist.vehicleIds.length - 1 && (
        <SplitHere ctx={ctx} consist={consist} i={i} />
      )}
    </div>
  );
}

export function ConsistList(props: VehicleProps) {
  const { ctx, consist } = props;
  return (
    <>
      <div className="section-title consist-heading">
        FAHRZEUGVERBAND
        <span>
          {consist.vehicleIds.length} Fzg. ·{' '}
          {consistLength(ctx.state, consist).toFixed(0)} m
        </span>
      </div>
      <div className="consist-list">
        {consist.vehicleIds.map((id, i) => (
          <ConsistEntry key={id} {...props} id={id} i={i} />
        ))}
      </div>
    </>
  );
}
