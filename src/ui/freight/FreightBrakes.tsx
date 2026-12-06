import type { GameState } from '../../shared/types';
import {
  freightBrakeReport,
  freightBrakeRule,
} from '../../simulation/freight-brakes';

export function FreightBrakes({ state }: { state: GameState }) {
  const c = state.consists.find((c) => c.id === state.freight?.consistId);
  if (!c) return null;
  const report = freightBrakeReport(
    c.vehicleIds.map((id) => state.vehicles[id]),
    freightBrakeRule(state),
  );
  return (
    <section aria-label="Bremsprüfung des Übergabeverbands">
      <div className="section-title">BREMSEN · AKTUELLER VERBAND</div>
      <p className="subtle">
        {report.safe
          ? 'Bremsleistung ausreichend'
          : 'Bremsleistung unzureichend'}{' '}
        · {report.brakeWeight.toFixed(1)} / {report.requiredWeight.toFixed(1)} t
        Bremsgewicht
        <br />
        {report.actualPercent.toFixed(1)} % vorhanden · {report.minimumPercent}{' '}
        % erforderlich · Zugfahrt höchstens {report.speedKmh} km/h
      </p>
    </section>
  );
}
