import { CommodityIcon } from './common/CommodityIcon';
import type { Consist, GameState } from '../shared/types';

type Props = { state: GameState; consist: Consist };

export function QuarryProgress({ state, consist }: Props) {
  const q = consist.quarry;
  if (!q) return null;
  const order = state.orders.find((o) => o.id === q.orderIds[q.index]);
  if (!order) return null;
  const phases = {
    position: 'Wagen aufstellen',
    open: 'Schieber öffnen',
    load: 'Schotter verladen',
    close: 'Schieber schließen',
  };
  return (
    <section aria-label="Schotterverladung" data-testid="quarry-progress">
      <b>
        <CommodityIcon id={order.commodity} />
        {phases[q.phase]} · Wagen {q.index + 1}/{q.orderIds.length}
      </b>
      <p>
        {state.vehicles[order.vehicleId].number} ·{' '}
        {state.vehicles[order.vehicleId].load.toFixed(1)} / {order.amount} t
      </p>
      <progress
        aria-label="Verladener Schotter"
        max={order.amount}
        value={state.vehicles[order.vehicleId].load}
      />
    </section>
  );
}
