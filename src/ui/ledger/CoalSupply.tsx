import type { Command, GameState } from '../../shared/types';
import { inboundTo, stock } from '../../simulation/economy-state';
import { COAL_STORE_CAPACITY } from '../../simulation/industries';
import { coalOrderReason, pendingCoal } from '../../simulation/ledger';
import { COAL_LOTS, COAL_PRICE } from '../../simulation/prices';
import { dayTime, mark, tonnes } from './format';

type Props = { state: GameState; command: (c: Command) => void };

function OrderButtons({ state, command }: Props) {
  return COAL_LOTS.map((amount) => {
    const reason = coalOrderReason(state, amount);
    return (
      <button
        key={amount}
        className="secondary"
        disabled={!!reason}
        title={reason ?? undefined}
        onClick={() => command({ type: 'orderCoal', amount })}
      >
        {amount} t bestellen · {mark(amount * COAL_PRICE.delivered, 0)}
      </button>
    );
  });
}

function Deliveries({ state }: { state: GameState }) {
  if (!state.ledger.coalDeliveries.length) return null;
  return (
    <ul className="coal-deliveries" aria-label="Bestellte Kohle">
      {state.ledger.coalDeliveries.map((d) => (
        <li key={d.id}>
          {d.amount} t · Ankunft {dayTime(d.dueAt)}
        </li>
      ))}
    </ul>
  );
}

function CoalStock({ state }: { state: GameState }) {
  const wagons = inboundTo(state, 'bw', 'Kohle') - pendingCoal(state);
  return (
    <p>
      Kohlebansen im Bw: <b>{tonnes(stock(state, 'bw', 'Kohle'))}</b> von{' '}
      {COAL_STORE_CAPACITY} t · mit Wagen unterwegs {tonnes(wagons)} · bestellt{' '}
      {tonnes(pendingCoal(state))}
    </p>
  );
}

function DirectDelivery({ state, command }: Props) {
  const reason = coalOrderReason(state, COAL_LOTS[0]);
  return (
    <section aria-label="Direktlieferung">
      <h3>Direktlieferung frei Bw · {mark(COAL_PRICE.delivered, 0)} je t</h3>
      <p className="subtle">
        Wird sofort bezahlt und kommt nach zwei Stunden Betriebszeit ohne
        Rangierarbeit in den Bansen.
      </p>
      <div className="button-row">
        <OrderButtons state={state} command={command} />
      </div>
      {reason && <p className="subtle">{reason}</p>}
      <Deliveries state={state} />
    </section>
  );
}

export function CoalSupply({ state, command }: Props) {
  return (
    <div className="coal-supply">
      <CoalStock state={state} />
      <DirectDelivery state={state} command={command} />
      <section aria-label="Eigenbeschaffung">
        <h3>
          Eigenbeschaffung ab Zeche Lindenau · {mark(COAL_PRICE.pit, 0)} je t
        </h3>
        <p className="subtle">
          Fehlt Kohle im Bw, entsteht ein Transportauftrag. Bezahlt wird beim
          Beladen der Wagen in Lindenau; die Wagen bringst du selbst zur
          Bekohlung und entlädst sie dort.
        </p>
      </section>
    </div>
  );
}
