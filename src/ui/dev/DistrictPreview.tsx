import type {
  DistrictFreight,
  DistrictTrain,
  DistrictWagon,
} from '../../shared/district-freight';
import { deliveryRuns } from '../../simulation/district-deliveries';
import { NEIGHBOURS } from '../../levels/network/rail-network';
import { COAL_THRESHOLD } from '../../simulation/district-formation';
import { clock, type AppCtx } from '../app/derive';
import { RegionalBalance } from '../timetable/RegionalBalance';

const fmt = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
function destination(w: DistrictWagon, train: DistrictTrain) {
  if (!train.arrived) return 'Westhafen';
  if (!w.label) return 'Wartet in Westhafen';
  return w.label + (w.delivered ? ' ✓' : ' · ' + clock(w.due!));
}

function WagonTable({ train }: { train: DistrictTrain }) {
  return (
    <table aria-label={'Wagenliste Dg ' + train.number}>
      <thead>
        <tr>
          <th>Nr.</th>
          <th>Bauart</th>
          <th>Ware</th>
          <th>t</th>
          <th>Ziel</th>
        </tr>
      </thead>
      <tbody>
        {train.wagons.map((w, i) => (
          <tr key={w.id}>
            <td>{i + 1}</td>
            <td title={w.model}>
              {w.mark}
              {w.brakeCab ? ' *' : ''}
            </td>
            <td>{w.commodity}</td>
            <td>{fmt.format(w.amount)}</td>
            <td>{destination(w, train)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Manifest({ train }: { train: DistrictTrain }) {
  return (
    <details>
      <summary>Wagenliste · {train.engine} + Pwg</summary>
      <WagonTable train={train} />* mit Bremserhaus · ✓ entladen
    </details>
  );
}

function status(train: DistrictTrain, now: number) {
  const next = train.calls.find((c) => c.time > now);
  if (next && next === train.calls[0]) return 'Abfahrt ' + clock(next.time);
  if (next) return 'Unterwegs nach ' + next.name;
  const done = train.wagons.filter((w) => w.delivered !== undefined).length;
  return (
    'Westhafen · ' + done + ' von ' + train.wagons.length + ' Wagen zugestellt'
  );
}

function Service({ train, now }: { train: DistrictTrain; now: number }) {
  const total = train.wagons.reduce((n, w) => n + w.amount, 0);
  const title = train.number === 6112 ? 'Kohleganzzug' : train.calls[0].name;
  return (
    <section>
      <strong>
        Dg {train.number} · {title}
      </strong>
      <div>
        {train.wagons.length} Wagen · {fmt.format(total)} t Ladung ·{' '}
        {fmt.format(train.length)} m
      </div>
      <div>
        {train.calls.map((c) => c.name + ' ' + clock(c.time)).join(' → ')}
      </div>
      <b>{status(train, now)}</b>
      <Manifest train={train} />
    </section>
  );
}

function Controls({ ctx }: { ctx: AppCtx }) {
  return (
    <nav>
      <a href="?testebene=region-dg">Regelbedarf</a>
      <a href="?testebene=region-dg-kohle">Kohlemangel</a>
      <button onClick={() => ctx.command({ type: 'pause' })}>
        {ctx.state.paused ? 'Fortsetzen' : 'Pause'}
      </button>
    </nav>
  );
}

function Deliveries({ plan, now }: { plan: DistrictFreight; now: number }) {
  const runs = deliveryRuns(plan, true);
  return (
    <details>
      <summary>Übergaben ab Westhafen · {runs.length} Fahrten</summary>
      {runs.map(({ calls, path, loads }) => (
        <div key={loads[0].wagon.id}>
          <b>{clock(calls[0].time)}</b> ·{' '}
          {path.map((id) => NEIGHBOURS[id].name).join(' → ')}
          <div>
            {loads.length} Wagen ·{' '}
            {loads.some((l) => l.estimate)
              ? 'vorläufig'
              : now < calls[0].time
                ? 'in Vorbereitung'
                : now < calls.at(-1)!.time
                  ? 'unterwegs'
                  : 'am Ziel'}
          </div>
        </div>
      ))}
    </details>
  );
}
type Props = { ctx: AppCtx; plan: DistrictFreight; children: React.ReactNode };
export function DistrictPreview({ ctx, plan, children }: Props) {
  const { state } = ctx;
  return (
    <details className="express-preview district-preview" open>
      <summary>Regionalbetrieb · Falkenried und Westhafen</summary>
      <Controls ctx={ctx} />
      {children}
      {state.linked?.freightRun?.wait && (
        <div role="alert">{state.linked.freightRun.wait}</div>
      )}
      <Deliveries plan={plan} now={state.time} />
      <strong>Einfuhr aus den Nachbarbezirken</strong>
      {plan.trains.map((train) => (
        <Service key={train.wagons[0].id} train={train} now={state.time} />
      ))}
      {!plan.trains.length && <p>Kein Zug bestellt.</p>}
      <div>
        Kohle noch offen · <b>{plan.coal} t</b> nach Zugbildung
      </div>
      <div>
        Ab {COAL_THRESHOLD} t Restbedarf fährt ein Ganzzug aus der Westmark.
      </div>
      <RegionalBalance state={state} />
      <a href="?testebene=region-holz&kulisse=aus&schatten=aus">
        Nur Holzfahrt starten
      </a>
    </details>
  );
}
