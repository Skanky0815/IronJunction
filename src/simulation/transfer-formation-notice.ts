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
    `zugbildung:${trip.id}:${trip.train.number}`,
  );
  if (!entry) return;
  const destination =
    trip.phase === 'returning'
      ? 'Falkenried'
      : stationById(s.network, trip.neighbourId)!.name;
  const facts = `Bei ${train} nach ${destination} wurde eine fehlerhafte Zugbildung festgestellt. Beanstandungen: ${reasons} Dafür wurden ${report.fine} M Strafe im Kassenbuch gebucht.`;
  radio(s, inspectorCall(trip, facts, report), facts, 'warning');
}

function inspectorCall(trip: TransferTrip, facts: string, report: Report) {
  return {
    line: {
      id: 'fine' as const,
      vars: { facts, code: report.violations[0]?.code ?? '' },
    },
    role: 'inspector' as const,
    from: 'Albrecht von Hagen · Bahnaufsicht',
    speaker: 'albrecht-von-hagen' as const,
    targets: [{ kind: 'vehicle' as const, id: trip.locomotiveId }],
  };
}
