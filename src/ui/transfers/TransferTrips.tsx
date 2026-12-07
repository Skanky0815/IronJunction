import type { AppCtx } from '../app/derive';
import { openTransfer } from './open-transfer';
import { tripText } from './trip-text';

export function TransferTrips({ ctx }: { ctx: AppCtx }) {
  if (!ctx.state.transfers.trips.length) return null;
  return (
    <section aria-label="Eigene Übergaben">
      <h3>Eigene Übergaben</h3>
      <ul className="transfer-goods">
        {ctx.state.transfers.trips.map((trip) => (
          <li key={trip.id}>
            {tripText(ctx.state, trip)}
            <button
              className="secondary"
              onClick={() => openTransfer(ctx, trip.locomotiveId)}
            >
              Übergabe {ctx.state.vehicles[trip.locomotiveId].number} öffnen
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
