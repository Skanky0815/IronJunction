import { deliveryRoute } from '../../simulation/delivery-route';
import { railways } from '../../shared/railways';
import type { Command, GameState, Purchase } from '../../shared/types';
import { purchaseStatus } from '../../simulation/purchase-pickup';
import { pendingPurchases, orderedVehicle } from '../../simulation/procurement';
import { ProcurementCatalog } from './ProcurementCatalog';

type Props = { state: GameState; command: (c: Command) => void };
type PurchaseProps = { state: GameState; purchase: Purchase };

function PurchaseRow({ state, purchase }: PurchaseProps) {
  return (
    <li>
      {orderedVehicle(state, purchase).number} ·{' '}
      {purchaseStatus(state, purchase)}
      {purchase.administration && ' · ' + railways[purchase.administration]}
    </li>
  );
}

function Pending(props: Props) {
  const open = props.state.purchases.filter((p) =>
    purchaseStatus(props.state, p),
  );
  if (!open.length) return null;
  return (
    <section aria-label="Bestellte Fahrzeuge">
      <h3>Bestellt</h3>
      <ul className="purchase-list">
        {open.map((p) => (
          <PurchaseRow key={p.id} purchase={p} state={props.state} />
        ))}
      </ul>
      {deliveryRoute(props.state)?.pickup &&
        pendingPurchases(props.state).length > 0 && (
          <p className="subtle">
            Fordere sie unter Strecke → {deliveryRoute(props.state)?.name} mit
            einer Übergabe an oder nimm sie auf der Rückfahrt einer eigenen
            Übergabe mit.
          </p>
        )}
    </section>
  );
}

export function ProcurementPanel(props: Props) {
  const route = deliveryRoute(props.state);
  if (!route?.active) return null;
  return (
    <div className="procurement">
      <p className="subtle">
        {route.run
          ? `Gekaufte Fahrzeuge werden sofort bezahlt. Der nächste Dg aus ${route.name} mit ausreichend Platz stellt sie auf ${route.track} ab. Halte das Gleis frei.`
          : `Gekaufte Fahrzeuge werden sofort bezahlt und stehen in ${route.name} bereit. Wie sie herkommen, entscheidest du bei der Übergabe.`}
      </p>
      <Pending {...props} />
      <ProcurementCatalog {...props} />
    </div>
  );
}
