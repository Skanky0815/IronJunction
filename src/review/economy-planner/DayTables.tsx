import type { ReactNode } from 'react';
import { commodityName } from '../../shared/commodity-name';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { tonnes } from '../../ui/ledger/format';
import type { Day, DayOutput, SiteDay } from './day';
import { accepts, goodsOf, iconOf } from '../../shared/needs';
import { portName, rounded, SPARE_PARTS, type Port } from './model';
import type { Planner } from './use-planner';

type Props = { planner: Planner; day: Day; share: number };

const at = (amount: number, share: number) =>
  tonnes(Math.round(rounded(amount * share) * 10) / 10);

function Good(props: {
  port: Port;
  problem?: boolean;
  bar?: ReactNode;
  children: ReactNode;
}) {
  const { port, problem, bar, children } = props;
  return (
    <li className={problem ? 'is-problem' : ''}>
      <CommodityIcon id={port.commodity} size={18} preview />
      <span>{portName(port)}</span>
      <b>{children}</b>
      {bar}
    </li>
  );
}

function Made(props: { port: Port; amount: number; share: number }) {
  const { port, amount, share } = props;
  const short = amount < port.amount;
  const bar = (
    <progress
      className={short ? 'is-short' : ''}
      aria-label={`${portName(port)} vom Tagesziel`}
      max={port.amount}
      value={amount * share}
    />
  );
  return (
    <Good port={port} bar={bar}>
      {at(amount, share)}
      {short && ` von ${tonnes(port.amount)}`}
    </Good>
  );
}

function Products(props: { outputs: DayOutput[]; share: number }) {
  const { outputs, share } = props;
  const planned = outputs.filter((o) => o.port.amount > 0);
  if (!planned.length) return <span className="note">–</span>;
  return (
    <ul>
      {planned.map(({ port, produced }) => (
        <Made key={port.id} {...{ port, share }} amount={produced} />
      ))}
    </ul>
  );
}

function state({ factor, limits, site }: SiteDay) {
  if (!site.outputs.length || factor === 1) return null;
  const goods = limits.map(portName).join(', ');
  return factor
    ? `läuft zu ${Math.round(factor * 100)} %, zu wenig ${goods}`
    : `steht still, es fehlt ${goods}`;
}

function Rest(props: {
  entries: { port: Port; amount: number }[];
  share: number;
  problem?: boolean;
}) {
  const { entries, share, problem } = props;
  const open = entries.filter((e) => e.amount > 0);
  if (!open.length) return <span className="note">–</span>;
  return (
    <ul>
      {open.map((e, i) => (
        <Good
          key={i}
          port={e.port}
          problem={problem && e.port.id !== SPARE_PARTS}
        >
          {at(e.amount, share)}
        </Good>
      ))}
    </ul>
  );
}

function SiteName(props: { planner: Planner; day: SiteDay }) {
  const { planner, day } = props;
  const { id, name } = day.site;
  const problem = state(day);
  return (
    <th scope="row">
      <button
        className="link"
        onClick={() => planner.select({ kind: 'site', id })}
      >
        {name}
      </button>
      {problem && <small className="is-problem">{problem}</small>}
    </th>
  );
}

function SiteRow(props: { planner: Planner; day: SiteDay; share: number }) {
  const { planner, day, share } = props;
  const { site, inputs, outputs } = day;
  const missing = inputs.map((i) => ({ port: i.port, amount: i.missing }));
  const left = [...outputs, ...inputs].map((e) => ({
    port: e.port,
    amount: e.left,
  }));
  return (
    <tr data-day-site={site.id}>
      <SiteName planner={planner} day={day} />
      <td>
        <Products outputs={outputs} share={share} />
      </td>
      <td>
        <Rest
          share={share}
          entries={inputs.map((i) => ({ port: i.port, amount: i.used }))}
        />
      </td>
      <td>
        <Rest problem share={share} entries={missing} />
      </td>
      <td>
        <Rest share={share} entries={left} />
      </td>
    </tr>
  );
}

function Head({ first }: { first: string }) {
  return (
    <thead>
      <tr>
        <th>{first}</th>
        <th>produziert</th>
        <th>verbraucht</th>
        <th>fehlt</th>
        <th>bleibt liegen</th>
      </tr>
    </thead>
  );
}

export function SiteDays({ planner, day, share }: Props) {
  const { filter, analysis, inScope } = planner;
  const stations = analysis.network.stations.filter((s) => inScope(s.id));
  const shown = day.sites.filter(
    ({ site }) =>
      !filter.length ||
      [...site.inputs, ...site.outputs].some((p) =>
        goodsOf(p).some((c) => filter.includes(c)),
      ),
  );
  return (
    <table className="site-days">
      <Head first="Betrieb" />
      {stations.map((station) => {
        const own = shown.filter((d) => d.site.station === station.id);
        if (!own.length) return null;
        return (
          <tbody key={station.id}>
            <tr className="day-station">
              <th colSpan={5}>{station.name}</th>
            </tr>
            {own.map((d) => (
              <SiteRow key={d.site.id} {...{ planner, share }} day={d} />
            ))}
          </tbody>
        );
      })}
    </table>
  );
}

export function GoodsDays({ planner, day, share }: Props) {
  const { filter } = planner;
  const shown = day.goods.filter(
    (g) =>
      (!filter.length || filter.some((c) => accepts(g.commodity, c))) &&
      g.produced + g.used + g.missing + g.left > 0,
  );
  return (
    <table>
      <Head first="Ware" />
      <tbody>
        {shown.map((g) => (
          <tr key={g.commodity} data-testid={`day-${g.commodity}`}>
            <th scope="row">
              <CommodityIcon id={iconOf(g.commodity)} size={18} preview />
              {commodityName(g.commodity)}
            </th>
            <td>{at(g.produced, share)}</td>
            <td>{at(g.used, share)}</td>
            <td className={g.missing ? 'is-problem' : ''}>
              {at(g.missing, share)}
            </td>
            <td>{at(g.left, share)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
