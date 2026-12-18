import { railways } from '../../shared/railways';
import type { Command, GameState, Purchase } from '../../shared/types';
import { pickupReason, purchaseStatus } from '../../simulation/purchase-pickup';
import {
  pendingPurchases,
  purchasedVehicle,
} from '../../simulation/procurement';
import { ProcurementCatalog } from './ProcurementCatalog';

type Props = { state: GameState; command: (c: Command) => void };

function PurchaseRow({
  state,
  command,
  purchase,
}: Props & { purchase: Purchase }) {
  const status = purchaseStatus(state, purchase);
  const pickup = !purchase.pickup;
  const reason = pickupReason(state, purchase, pickup);
  return (
    <li>
      {purchasedVehicle(purchase).number} · {status}
      {purchase.administration && ' · ' + railways[purchase.administration]}
      {!reason && (
        <button
          type="button"
          className="secondary"
          onClick={() =>
            command({ type: 'purchasePickup', purchaseId: purchase.id, pickup })
          }
        >
          {pickup ? 'Selbst in Lindenau abholen' : 'Doch liefern lassen'}
        </button>
      )}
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
          <PurchaseRow key={p.id} purchase={p} {...props} />
        ))}
      </ul>
      {!props.state.westhafenRuns &&
        pendingPurchases(props.state).length > 0 &&
        !props.state.freight?.enabled && (
          <p className="subtle">
            Die Übergabe forderst du unter Strecke → Lindenau an.
          </p>
        )}
    </section>
  );
}

export function ProcurementPanel(props: Props) {
  return (
    <div className="procurement">
      <p className="subtle">
        {props.state.westhafenRuns ? (
          'Gekaufte Fahrzeuge werden sofort bezahlt. Der nächste Dg aus Falkenried mit ausreichend Platz stellt sie auf G5 ab. Halte das Gleis frei.'
        ) : (
          <>
            Gekaufte Fahrzeuge werden sofort bezahlt und kommen mit der nächsten
            Übergabe aus Lindenau auf Gleis 4. Wer selbst abholt, findet das
            Fahrzeug in Lindenau bei der Rückfahrt der eigenen Übergabe.
          </>
        )}
      </p>
      <Pending {...props} />
      <ProcurementCatalog {...props} />
    </div>
  );
}
