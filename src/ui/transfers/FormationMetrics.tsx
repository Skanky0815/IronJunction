import { Gauge, Scale, Timer, UsersRound } from 'lucide-react';
import type { transferFormation } from '../../simulation/transfer-formation';
import { tonnes } from '../ledger/format';

type Report = ReturnType<typeof transferFormation>;
export function FormationMetrics({ report }: { report: Report }) {
  const { b, enough } = brakeStatus(report);
  return (
    <div className="transfer-metrics">
      <div className="transfer-metric">
        <span>
          <Scale size={14} /> Zugmasse
        </span>
        <b>{tonnes(b.mass)}</b>
        <small>Lok, Wagen und Ladung</small>
      </div>
      <div className={`transfer-metric ${enough ? 'is-ready' : 'is-short'}`}>
        <span>
          <Gauge size={14} /> Bremsgewicht
        </span>
        <b>{tonnes(b.brakeWeight)}</b>
        <small>
          {tonnes(b.requiredWeight)} erforderlich · {b.minimumPercent} % bei{' '}
          {b.speedKmh} km/h
        </small>
      </div>
      <BrakemenMetric report={report} />
      <VmaxMetric report={report} />
    </div>
  );
}

function VmaxMetric({ report }: { report: Report }) {
  return (
    <div className="transfer-metric" data-testid="formation-vmax">
      <span>
        <Timer size={14} /> Höchstgeschwindigkeit
      </span>
      <b>{report.vmax.kmh} km/h</b>
      <small>
        {report.vmax.braked
          ? 'durch Bremsgewicht begrenzt'
          : 'durch Fahrzeuge oder Strecke begrenzt'}
      </small>
    </div>
  );
}

function brakeStatus(report: Report) {
  const b = report.brakes;
  return { b, enough: b.brakeWeight + 1e-6 >= b.requiredWeight };
}

function BrakemenMetric({ report }: { report: Report }) {
  return (
    <div className="transfer-metric">
      <span>
        <UsersRound size={14} /> Bremser
      </span>
      <b>{report.brakemen.length}</b>
      <small>{report.brakemen.length} Bremser eingeteilt</small>
    </div>
  );
}
