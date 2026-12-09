import type { Command, GameState, Purchase } from '../../shared/types';
import { pickupReason, purchaseStatus } from '../../simulation/purchase-pickup';
import {
  offers,
  pendingPurchases,
  purchasedVehicle,
  type Offer,
} from '../../simulation/procurement';
import { OfferFamilyRow } from './OfferFamilyRow';
import { groupOfferFamilies } from './offer-families';

type Props = { state: GameState; command: (c: Command) => void };

function OfferTable({
  title,
  list,
  ...props
}: Props & { title: string; list: Offer[] }) {
  return (
    <table className="ledger-table" aria-label={title}>
      <caption>{title}</caption>
      <thead>
        <tr>
          <th scope="col">Bauart</th>
          <th scope="col" className="amount">
            Kaufpreis
          </th>
          <th scope="col" className="amount">
            Unterhalt je Tag
          </th>
          <th scope="col" className="amount" aria-label="Aktion" />
        </tr>
      </thead>
      <tbody>
        {groupOfferFamilies(list).map((family) => (
          <OfferFamilyRow key={family.id} family={family} {...props} />
        ))}
      </tbody>
    </table>
  );
}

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
      {pendingPurchases(props.state).length > 0 &&
        !props.state.freight?.enabled && (
          <p className="subtle">
            Keine wiederkehrende Übergabe eingerichtet: Übergabe im Fahrplan
            anfordern.
          </p>
        )}
    </section>
  );
}

export function ProcurementPanel(props: Props) {
  const all = offers();
  return (
    <div className="procurement">
      <p className="subtle">
        Gekaufte Fahrzeuge werden sofort bezahlt und kommen mit der nächsten
        Übergabe aus Lindenau auf Gleis 4. Passt nicht alles in den Zug, folgt
        der Rest mit der nächsten Übergabe. Wer selbst abholt, findet das
        Fahrzeug in Lindenau bei der Rückfahrt der eigenen Übergabe.
      </p>
      <Pending {...props} />
      {(
        [
          ['Lokomotiven', 'locomotive'],
          ['Personen- und Gepäckwagen', 'coach'],
          ['Güterwagen', 'wagon'],
        ] as const
      ).map(([title, kind]) => (
        <OfferTable
          key={kind}
          title={title}
          list={all.filter((o) => o.kind === kind)}
          {...props}
        />
      ))}
    </div>
  );
}
