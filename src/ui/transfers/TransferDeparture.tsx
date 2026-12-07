import { TransferConsist } from './TransferConsist';
import type { AppCtx } from '../app/derive';
import { TransferActions } from './TransferActions';

export function TransferDeparture({ ctx }: { ctx: AppCtx }) {
  const id = ctx.ui.panels.transferLocomotiveId;
  const vehicle = id ? ctx.state.vehicles[id] : undefined;
  const consist =
    vehicle &&
    ctx.state.consists.find((c) => c.vehicleIds.includes(vehicle.id));
  if (!vehicle || !consist)
    return <p>Der ausgewählte Zug ist nicht mehr verfügbar.</p>;
  return (
    <section aria-label={`Übergabe ${vehicle.number}`}>
      <TransferConsist ctx={ctx} vehicle={vehicle} consist={consist} />
      <TransferActions
        key={vehicle.id}
        ctx={ctx}
        vehicle={vehicle}
        consist={consist}
      />
    </section>
  );
}
