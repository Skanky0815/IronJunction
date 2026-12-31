import { clock, type AppCtx } from '../app/derive';
import type { RegionalFreight } from '../../shared/regional-freight';
import './regional-preview.css';

const tonnes = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});
const phases = {
  ready: 'Falkenried · abfahrbereit',
  offered: 'Zug angeboten',
  departing: 'Ausfahrt',
  transit: 'Auf der Strecke',
  entering: 'Einfahrt',
  shunting: 'Rangierfahrt zum Ladehof',
  unloading: 'Gleis G4 · Entladung',
  empty: 'Westhafen · Wagen leer',
  home: 'Leerwagen zurück in Falkenried',
};
const labels = {
  out: 'Falkenried ab',
  arrival: 'Westhafen an',
  unloaded: 'Entladung beendet',
  back: 'Westhafen ab',
  home: 'Falkenried an',
};
function Journal({ run }: { run: RegionalFreight }) {
  return (
    <table>
      <tbody>
        {(Object.keys(labels) as (keyof typeof labels)[]).map((key) => (
          <tr key={key}>
            <th>{labels[key]}</th>
            <td>
              {run.times[key] !== undefined ? clock(run.times[key]) : '—'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Submit({ ctx, run }: { ctx: AppCtx; run: RegionalFreight }) {
  const action = run.phase === 'ready' ? 'send' : 'return';
  if (run.phase === 'home')
    return <a href="?testebene=region-holz">Neue Probefahrt</a>;
  if (run.phase !== 'ready' && run.phase !== 'empty') return null;
  return (
    <button
      disabled={!!run.requested}
      onClick={() => ctx.command({ type: 'regionalFreight', action })}
    >
      {action === 'send'
        ? 'Holz nach Westhafen anbieten'
        : 'Leerwagen zurück anfordern'}
    </button>
  );
}

export function FreightPreview({ ctx }: { ctx: AppCtx }) {
  const run = ctx.state.linked?.freightRun;
  if (!run) return null;
  return (
    <details className="express-preview" open>
      <summary>Holzfahrt · {phases[run.phase]}</summary>
      <div>
        {run.number} · {tonnes.format(run.load)} t Schnittholz
      </div>
      <div>Ladehof G4 · {tonnes.format(run.stock)} t auf Lager</div>
      <div>
        {tonnes.format(run.delivered)} von {run.amount} t geliefert · Bestellung
        G4 {run.demand} t
      </div>
      <Journal run={run} />
      <div>
        {run.train ? 'Üb ' + run.train + ' · ' : ''}Strecke{' '}
        {run.reserved ? 'belegt' : 'frei'}
      </div>
      {run.wait && <div role="alert">{run.wait}</div>}
      <Submit ctx={ctx} run={run} />
    </details>
  );
}
