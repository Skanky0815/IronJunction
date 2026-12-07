import { TRANSFER_BRAKEMAN_COST } from '../../simulation/transfer-crew-cost';
import { FormationMetrics } from './FormationMetrics';
import type { Consist } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import { brakeEquipment } from '../../simulation/freight-brakes';
import {
  availableBrakemen,
  type transferFormation,
} from '../../simulation/transfer-formation';

type Props = {
  ctx: AppCtx;
  consist: Consist;
  report: ReturnType<typeof transferFormation>;
  brakemen: string[];
  setBrakemen: (ids: string[]) => void;
};

export function FormationDetails(p: Props) {
  return (
    <>
      <FormationMetrics report={p.report} />
      <fieldset className="transfer-brakes">
        <legend>Handbremsen besetzen</legend>
        {availableBrakemen(p.ctx.state, p.consist).map((id) => (
          <BrakeChoice key={id} {...p} id={id} />
        ))}
        {!availableBrakemen(p.ctx.state, p.consist).length && (
          <p>Keine bedienbare Handbremse im Verband.</p>
        )}
      </fieldset>
      <p className="subtle">
        Keine Vorauswahl: Nur eingeteilte Bremser zählen. Je Bremser fallen{' '}
        {TRANSFER_BRAKEMAN_COST} M pro Übergabe an.
      </p>
    </>
  );
}

function BrakeChoice(p: Props & { id: string }) {
  const vehicle = p.ctx.state.vehicles[p.id];
  const weight = brakeEquipment(vehicle).handWeight;
  return (
    <label>
      <input
        type="checkbox"
        checked={p.brakemen.includes(p.id)}
        onChange={(e) =>
          p.setBrakemen(
            e.target.checked
              ? [...p.brakemen, p.id]
              : p.brakemen.filter((id) => id !== p.id),
          )
        }
      />
      <span>
        Bremser auf <b>{vehicle.number}</b>
      </span>
      <small>{weight} t Bremsgewicht</small>
    </label>
  );
}
