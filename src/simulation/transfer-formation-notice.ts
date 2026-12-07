import type { GameState, TransferTrip } from '../shared/types';
import type { transferFormation } from './transfer-formation';
import { book } from './ledger';
import { radio } from './radio';
import { trainLabel } from './train-numbers';
import { stationById } from './neighbour-stock';

type Report = ReturnType<typeof transferFormation>;

export function settleTransferFine(
  s: GameState,
  trip: TransferTrip,
  report: Report,
) {
  if (!report.fine) return;
  const reasons = report.violations.map((v) => v.message).join(' ');
  const train = trainLabel(trip.train);
  const entry = book(
    s,
    'Strafen',
    -report.fine,
    `${train} · Zugbildung: ${reasons}`,
    `zugbildung:${trip.id}`,
  );
  if (!entry) return;
  const destination = stationById(s.network, trip.neighbourId)!.name;
  radio(
    s,
    {
      role: 'inspector',
      from: 'Albrecht von Hagen · Bahnaufsicht',
      speaker: 'albrecht-von-hagen',
      targets: [{ kind: 'vehicle', id: trip.locomotiveId }],
    },
    `Bei ${train} nach ${destination} wurde eine fehlerhafte Zugbildung festgestellt. Beanstandungen: ${reasons} Dafür wurden ${report.fine} M Strafe im Kassenbuch gebucht.`,
    'warning',
  );
}
