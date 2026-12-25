import { LifeBuoy } from 'lucide-react';
import type { AppCtx } from './derive';
import { Dialog } from '../common/Dialog';
import { mark } from '../ledger/format';
import { EMERGENCY_CLEARANCE_PRICE } from '../../simulation/prices';
import { runningTrains } from '../../simulation/day-end';
import { dayOf, nextServiceStart } from '../../simulation/service-day';

export function EmergencyButton({ ctx }: { ctx: AppCtx }) {
  if (ctx.state.linked) return null;
  return (
    <button
      className="emergency-button danger"
      aria-haspopup="dialog"
      aria-label="Noträumung"
      title="Noträumung"
      onClick={() => ctx.ui.panels.setEmergency(true)}
    >
      <LifeBuoy size={16} />
      <span>Noträumung</span>
    </button>
  );
}

function Consequences({ ctx }: { ctx: AppCtx }) {
  const trains = runningTrains(ctx.state);
  const day = dayOf(nextServiceStart(ctx.state.time)) + 1;
  return (
    <>
      <p>
        Geht im Bahnhof und auf den Strecken nichts mehr, lässt die Bahnaufsicht
        räumen. Laufende Fahrplanfahrten werden zurückgesetzt, Fahrstraßen und
        Streckenblöcke aufgelöst. Danach beginnt Tag{' '}
        {String(day).padStart(2, '0')} um 08:00 Uhr mit dem gewohnten
        Tagesabschluss.
      </p>
      <p>
        Eigene Übergaben auf dem Rückweg behalten Wagen und Ladung und werden
        auf ein freies Übergabegleis gestellt, sonst vor das Einfahrsignal.
        Andere eigene Fahrzeuge bleiben stehen; ihre Fahraufträge enden.
        {trains.length > 0 && ` Noch unterwegs: ${trains.join(', ')}.`}
      </p>
      <p className="emergency-price">
        Kosten: <b>{mark(-EMERGENCY_CLEARANCE_PRICE, 0)}</b>
      </p>
    </>
  );
}

export function EmergencyDialog({ ctx }: { ctx: AppCtx }) {
  const { panels } = ctx.ui;
  if (!panels.emergency) return null;
  const close = () => panels.setEmergency(false);
  const clear = () => {
    ctx.command({ type: 'emergencyClearance' });
    close();
    panels.setDayEnd(false);
  };
  return (
    <Dialog
      label="Noträumung"
      title="Noträumung"
      size="medium"
      className="emergency-dialog"
      onClose={close}
    >
      <Consequences ctx={ctx} />
      <div className="day-end-actions">
        <button className="secondary" onClick={close}>
          Abbrechen
        </button>
        <button className="primary" onClick={clear}>
          <LifeBuoy size={15} />
          Noträumung anordnen
        </button>
      </div>
    </Dialog>
  );
}
