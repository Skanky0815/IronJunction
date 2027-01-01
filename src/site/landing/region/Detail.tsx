import { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { clockMinutes } from '../../../ui/app/derive';
import { GoodsLabel } from '../../../ui/common/WagonGoods';
import { segment } from '../../../levels/regions/network';
import { commodityName } from '../../../shared/commodity-name';
import {
  arrival,
  nameOf,
  playable,
  position,
  region,
  type Plan,
  type Run,
} from './plan';
import { stockAt, tonnes, type Goods } from './production';

type DetailProps = {
  plan: Plan;
  time: number;
  id: string;
  show: (run: Run, at: number) => void;
};

function departures({ plan, time, id }: DetailProps) {
  return plan.runs
    .flatMap((run) => {
      const stop = run.calls.find((c) => c.id === id);
      const at = stop?.departure;
      if (
        at == null ||
        at < time ||
        stop === run.calls.at(-1) ||
        (stop?.arrival === at && stop !== run.calls[0])
      )
        return [];
      return [{ run, at }];
    })
    .sort((a, b) => a.at - b.at)
    .slice(0, 5);
}

function Departures(props: DetailProps) {
  const next = departures(props);
  return (
    <div className="region-schedule">
      <h4>Nächste Abfahrten</h4>
      {next.map(({ run, at }) => (
        <button key={run.id} onClick={() => props.show(run, at)}>
          <time>{clockMinutes(at)}</time>{' '}
          <b>{run.loads && run.label.startsWith('Üb') ? 'Üb' : run.label}</b>{' '}
          <span>{nameOf(run.calls.at(-1)!.id)}</span>
          <ArrowRight size={14} />
        </button>
      ))}
      {!next.length && (
        <p>Für heute sind keine weiteren Abfahrten vorgesehen.</p>
      )}
      <p>Wähle eine Fahrt, um ihren Laufweg und die Zugbildung zu sehen.</p>
    </div>
  );
}

type EconomyProps = { rows: Goods[]; time: number };
function StockRows({ rows, time }: EconomyProps) {
  return (
    <tbody>
      {rows.map((row) => (
        <tr key={row.commodity}>
          <th scope="row">
            <GoodsLabel id={row.commodity} />
          </th>
          <td>{row.supply ? tonnes(row.supply) : '–'}</td>
          <td>{row.demand ? tonnes(row.demand) : '–'}</td>
          <td>{tonnes(stockAt(row, time))}</td>
        </tr>
      ))}
    </tbody>
  );
}
function Economy(props: EconomyProps) {
  return (
    <>
      <h4>Erzeugung und Bedarf pro Tag</h4>
      <div className="region-goods">
        <table>
          <thead>
            <tr>
              <th>Ware</th>
              <th>Erzeugt</th>
              <th>Bedarf</th>
              <th>Lager</th>
            </tr>
          </thead>
          <StockRows {...props} />
        </table>
      </div>
      <p>
        Das Lager zeigt den Stand zur vollen Stunde, wenn die Betriebe ohne
        weitere Bahnlieferungen arbeiten.
      </p>
    </>
  );
}

function Depot({ base }: { base: Plan['depots'][number] }) {
  return (
    <>
      <h4>Lokbedarf für den Betriebstag</h4>
      <dl>
        {[
          ['Reisezüge', base.passenger],
          ['Güterzüge', base.goods],
          ['Rangierdienst', base.yard],
          ['Reserve', base.reserve],
          ['Lokomotiven gesamt', base.duties.length],
        ].map(([label, n]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{n}</dd>
          </div>
        ))}
      </dl>
      <p>
        Für diese Umläufe sind {base.fuel.toLocaleString('de-DE')} kg Kohle und{' '}
        {base.water.toLocaleString('de-DE')} l Wasser eingeplant. Die
        Lokmannschaften haben {base.services} Behandlungsstopps vor sich.
      </p>
    </>
  );
}

function Views({
  options,
  active,
  pick,
}: {
  options: string[];
  active: string;
  pick: (key: string) => void;
}) {
  return (
    <div className="region-views">
      {options.map((key) => (
        <button
          key={key}
          aria-pressed={key === active}
          onClick={() => pick(key)}
        >
          {key}
        </button>
      ))}
    </div>
  );
}
function PlaceHeading({ id }: { id: string }) {
  const local = playable.includes(id);
  const title = !region.places[id]
    ? 'Nachbarbezirk'
    : local
      ? 'Spielbarer Bahnhof'
      : 'Bahnhof im Fahrplan';
  return (
    <>
      <p className="landing-kicker">{title}</p>
      <h3>{nameOf(id)}</h3>
    </>
  );
}
export function StationDetail(props: DetailProps) {
  const { plan, id, time } = props;
  const [view, setView] = useState('Fahrplan');
  const name = nameOf(id),
    base = plan.depots.find((b) => b.home === name);
  const local = playable.includes(id);
  const rows = plan.stocks[id];
  const options = [
    'Fahrplan',
    ...(rows ? ['Wirtschaft'] : []),
    ...(base ? ['Lokdienst'] : []),
  ];
  const active = options.includes(view) ? view : 'Fahrplan';
  return (
    <>
      <PlaceHeading id={id} />
      <Views options={options} active={active} pick={setView} />
      {active === 'Fahrplan' && <Departures {...props} />}
      {active === 'Wirtschaft' && <Economy rows={rows} time={time} />}
      {active === 'Lokdienst' && base && <Depot base={base} />}
      {local && (
        <a href={'./spiel.html?station=' + id}>
          Dienst in {name} antreten <ArrowRight size={15} />
        </a>
      )}
    </>
  );
}

function Manifest({ run }: { run: Run }) {
  const totals = new Map<string, number>();
  for (const { wagon, to } of run.loads ?? []) {
    const key = commodityName(wagon.commodity) + ' nach ' + nameOf(to);
    totals.set(key, (totals.get(key) ?? 0) + wagon.amount);
  }
  return (
    <dl>
      {[...totals].map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{tonnes(value)}</dd>
        </div>
      ))}
    </dl>
  );
}

function Progress({ run, time }: { run: Run; time: number }) {
  const t = position(run, time);
  if (!t)
    return (
      <p>
        {time >= arrival(run)
          ? 'Am Ziel angekommen.'
          : 'Noch nicht abgefahren.'}
      </p>
    );
  const { sections, meters } = segment(region, t.from, t.to);
  const block = Math.floor(t.fraction * sections) + 1;
  return (
    <p>
      {t.status} Uhr
      {!t.waiting && (
        <>
          {' '}
          · {meters / 1000} km · Block {block} von {sections}
        </>
      )}
    </p>
  );
}

type TrainProps = {
  run: Run;
  time: number;
  back: () => void;
  seek: (n: number) => void;
};

function Itinerary({ run, seek }: Pick<TrainProps, 'run' | 'seek'>) {
  return (
    <ol>
      {run.calls.map((c, i) => {
        const at = c.departure ?? c.arrival!;
        return (
          <li key={c.id}>
            <button onClick={() => seek(at)}>
              <time>{clockMinutes(at)}</time> {nameOf(c.id)}
              <small>
                {!i
                  ? 'ab'
                  : i === run.calls.length - 1
                    ? 'an'
                    : c.arrival === at
                      ? 'durch'
                      : 'ab'}
              </small>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function TrainDetail({ run, time, back, seek }: TrainProps) {
  return (
    <>
      <button className="region-back" onClick={back}>
        <ArrowLeft size={15} /> Zum Bahnhof
      </button>
      <h3>{run.label}</h3>
      <b>{run.category}</b>
      <p>
        {run.engine} · {run.cars} Wagen
      </p>
      <Itinerary run={run} seek={seek} />
      <Progress run={run} time={time} />
      {run.loads && <Manifest run={run} />}
      {run.duty && (
        <p>
          Die Lok fährt heute {run.duty.runs.length} Züge über insgesamt{' '}
          {run.duty.km} km. Heimatbahnhof ist {run.duty.home}.
        </p>
      )}
    </>
  );
}
