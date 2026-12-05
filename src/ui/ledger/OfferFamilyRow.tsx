import { useState } from 'react';
import type { Command, GameState } from '../../shared/types';
import { purchaseReason } from '../../simulation/procurement';
import type { OfferFamily } from './offer-families';
import { mark } from './format';
type Props = {
  state: GameState;
  command: (c: Command) => void;
  family: OfferFamily;
};
export function OfferFamilyRow({ state, command, family }: Props) {
  const [model, setModel] = useState(family.offers[0].model);
  const offer =
    family.offers.find((o) => o.model === model) ?? family.offers[0];
  const reason = purchaseReason(state, offer.model);
  return (
    <tr>
      <OfferTitle family={family} model={offer.model} onChange={setModel} />
      <td className="amount">{mark(offer.price, 0)}</td>
      <td className="amount">{mark(offer.upkeep)}</td>
      <td className="amount">
        <button
          className="secondary"
          disabled={!!reason}
          title={reason ?? undefined}
          aria-label={`${offer.label} kaufen`}
          onClick={() => command({ type: 'buyVehicle', model: offer.model })}
        >
          Kaufen
        </button>
      </td>
    </tr>
  );
}

function OfferTitle({
  family,
  model,
  onChange,
}: {
  family: OfferFamily;
  model: string;
  onChange: (model: string) => void;
}) {
  return (
    <th scope="row">
      {family.title}
      {family.offers.length > 1 && (
        <select
          className="offer-bauart"
          aria-label={`Bauart für ${family.title}`}
          value={model}
          onChange={(e) => onChange(e.target.value)}
        >
          {family.offers.map((o) => (
            <option key={o.model} value={o.model}>
              {o.label}
            </option>
          ))}
        </select>
      )}
    </th>
  );
}
