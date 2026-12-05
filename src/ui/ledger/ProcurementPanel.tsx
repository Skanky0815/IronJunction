import type { Command, GameState } from '../../shared/types';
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

function Pending({ state }: { state: GameState }) {
  const pending = pendingPurchases(state);
  if (!pending.length) return null;
  return (
    <section aria-label="Bestellte Fahrzeuge">
      <h3>Bestellt · Anlieferung mit der nächsten Übergabe</h3>
      <ul className="purchase-list">
        {pending.map((p) => (
          <li key={p.id}>{purchasedVehicle(p).number}</li>
        ))}
      </ul>
      {!state.freight?.enabled && (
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
        der Rest mit der nächsten Übergabe.
      </p>
      <Pending state={props.state} />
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
