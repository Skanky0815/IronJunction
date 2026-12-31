import { CommodityIcon } from './common/CommodityIcon';
import type { Consist, GameState } from '../shared/types';

type Props = { state: GameState; consist: Consist };

export function QuarryProgress({ state, consist }: Props) {
  const q = consist.quarry;
  if (!q) return null;
  const order = state.orders.find((o) => o.id === q.orderIds[q.index]);
  if (!order) return null;
  const boards = order.commodity === 'Schnittholz';
  const phases = loadingPhases(boards);
  return (
    <section
      aria-label={boards ? 'Holzverladung' : 'Schotterverladung'}
      data-testid="quarry-progress"
    >
      <b>
        <CommodityIcon id={order.commodity} />
        {phases[q.phase]} · Wagen {q.index + 1}/{q.orderIds.length}
      </b>
      <p>
        {state.vehicles[order.vehicleId].number} ·{' '}
        {state.vehicles[order.vehicleId].load.toFixed(1)} / {order.amount} t
      </p>
      <progress
        aria-label={boards ? 'Verladenes Schnittholz' : 'Verladener Schotter'}
        max={order.amount}
        value={state.vehicles[order.vehicleId].load}
      />
    </section>
  );
}

function loadingPhases(boards: boolean) {
  const phases = {
    position: 'Wagen aufstellen',
    open: boards ? 'Paket anschlagen' : 'Schieber öffnen',
    load: boards ? 'Bretter verladen' : 'Schotter verladen',
    close: boards ? 'Kran freimachen' : 'Schieber schließen',
  };
  return phases;
}
