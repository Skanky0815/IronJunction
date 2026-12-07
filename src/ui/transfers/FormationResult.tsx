import { TRANSFER_BRAKEMAN_COST } from '../../simulation/transfer-crew-cost';
import { CircleCheck, TriangleAlert } from 'lucide-react';
import type { transferFormation } from '../../simulation/transfer-formation';

type Report = ReturnType<typeof transferFormation>;
export function FormationResult({ report }: { report: Report }) {
  const issues = report.violations.length;
  return (
    <section
      className={`transfer-result ${issues ? 'has-issues' : 'is-ready'}`}
      aria-label="Prüfergebnis"
    >
      <h4>
        {issues ? <TriangleAlert size={18} /> : <CircleCheck size={18} />}
        {issues ? 'Vor der Ausfahrt korrigieren' : 'Zugbildung in Ordnung'}
        <span>
          {issues
            ? `${issues} ${issues === 1 ? 'Hinweis' : 'Hinweise'}`
            : 'Keine Strafzahlung'}
        </span>
      </h4>
      {issues > 0 && (
        <ul>
          {report.violations.map((v) => (
            <li key={v.code}>
              <span>{v.message}</span>
              <b className="transfer-cost">−{v.fine} M</b>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function FormationCost({ report }: { report: Report }) {
  const total = report.crewCost + report.fine;
  return (
    <div
      className="transfer-cost-summary"
      role="group"
      aria-label="Übergabekosten"
    >
      <CostLine
        label={`Personal · ${report.brakemen.length} Bremser × ${TRANSFER_BRAKEMAN_COST} M`}
        amount={report.crewCost}
      />
      <CostLine label="Mögliche Strafzahlung" amount={report.fine} />
      <div className="transfer-cost-total">
        <span>Gesamtkosten bei tatsächlicher Übergabe</span>
        <b className={total ? 'transfer-cost' : undefined}>
          {total ? `−${total}` : 0} M
        </b>
      </div>
      <small>Abbrechen oder Korrigieren kostet nichts.</small>
    </div>
  );
}

function CostLine({ label, amount }: { label: string; amount: number }) {
  return (
    <div className="transfer-cost-line">
      <span>{label}</span>
      <strong className={amount ? 'transfer-cost' : undefined}>
        {amount ? `−${amount}` : 0} M
      </strong>
    </div>
  );
}
