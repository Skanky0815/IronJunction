import { Fragment, useMemo } from 'react';
import { commodityName } from '../../shared/commodity-name';
import { railways } from '../../shared/railways';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { tonnes } from '../../ui/ledger/format';
import {
  countriesOf,
  FULL_TRAIN,
  TRAIN_WAGONS,
  tradesOf,
  trainRhythm,
  type Country,
  type Rest,
  type Trade,
} from './countries';
import type { Region } from './model';
import type { Planner } from './use-planner';

const trains = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });

function total(trades: Trade[]) {
  const wagons = trades.reduce((sum, t) => sum + t.wagons, 0);
  return trains.format(wagons / TRAIN_WAGONS);
}

function Goods({ trades }: { trades: Trade[] }) {
  if (!trades.length) return <>–</>;
  return (
    <ul>
      {trades.map((t) => (
        <li key={t.commodity}>
          <CommodityIcon id={t.commodity} size={16} preview />
          {commodityName(t.commodity)}
          <span>{tonnes(t.tonnes)}</span>
        </li>
      ))}
    </ul>
  );
}

function Rests({ rests }: { rests: Rest[] }) {
  if (!rests.length) return <>–</>;
  return (
    <ul>
      {rests.map((r) => (
        <li key={r.name}>
          <CommodityIcon id={r.commodity} size={16} preview />
          {r.name}
          <span>{tonnes(r.tonnes)}</span>
        </li>
      ))}
    </ul>
  );
}

function Networks(props: { regions: Region[]; open: (hub: string) => void }) {
  return props.regions.map((r) => (
    <button key={r.hub} className="link" onClick={() => props.open(r.hub)}>
      Netz {r.name}
    </button>
  ));
}

function CountryRow(props: { country: Country; open: (hub: string) => void }) {
  const { country, open } = props;
  const { railway, regions, towns, exports, imports, spare, missing } = country;
  return (
    <tr data-testid={`country-${railway}`}>
      <th scope="row">
        {railways[railway]}
        <small>{towns}</small>
        <Networks regions={regions} open={open} />
      </th>
      <td>
        <b>{total(exports)}</b>
        <Goods trades={exports} />
      </td>
      <td>
        <b>{total(imports)}</b>
        <Goods trades={imports} />
      </td>
      <td>
        <Rests rests={spare} />
      </td>
      <td>
        <Rests rests={missing} />
      </td>
    </tr>
  );
}

function Relation({ trade }: { trade: Trade }) {
  const { from, to, commodity, wagons } = trade;
  return (
    <tr>
      <td>
        {railways[from]} – {railways[to]}
      </td>
      <td>{commodityName(commodity)}</td>
      <td>{tonnes(trade.tonnes)}</td>
      <td>{trains.format(wagons)}</td>
      <td>{wagons > 0 ? trainRhythm(wagons) : '–'}</td>
    </tr>
  );
}

const RELATION_HEADS = [
  'Von – nach',
  'Ware',
  'Menge',
  'Wagen je Tag',
  'Ganzzug',
];
const COUNTRY_HEADS = [
  'Land',
  'Liefert, in Ganzzügen',
  'Bezieht, in Ganzzügen',
  'Ohne Abnehmer',
  'Fehlt',
];

function Heads({ names }: { names: string[] }) {
  return (
    <thead>
      <tr>
        {names.map((name) => (
          <th key={name}>{name}</th>
        ))}
      </tr>
    </thead>
  );
}

function Relations({ trades }: { trades: Trade[] }) {
  const full = trades.filter((t) => t.wagons >= FULL_TRAIN);
  const rest = trades.filter((t) => t.wagons < FULL_TRAIN);
  const groups = [
    ['Täglich mindestens ein Ganzzug', full],
    ['Zu wenig für einen täglichen Ganzzug', rest],
  ] as const;
  return (
    <table>
      <Heads names={RELATION_HEADS} />
      <tbody>
        {groups.map(([name, list]) => (
          <Fragment key={name}>
            <tr className="day-station">
              <th colSpan={5}>
                {name} ({list.length})
              </th>
            </tr>
            {list.map((t) => (
              <Relation key={`${t.from}:${t.to}:${t.commodity}`} trade={t} />
            ))}
          </Fragment>
        ))}
      </tbody>
    </table>
  );
}

function Note() {
  return (
    <p className="note">
      Mengen je Tag zwischen den Bahnverwaltungen der Stationen. Ein Ganzzug hat{' '}
      {FULL_TRAIN} bis {TRAIN_WAGONS} Wagen mit einer Ware. Die Summen je Land
      rechnen mit {TRAIN_WAGONS} Wagen. Stationen ohne Bahnverwaltung fehlen
      hier.
    </p>
  );
}

function Countries(props: {
  countries: Country[];
  open: (hub: string) => void;
}) {
  return (
    <table className="site-days">
      <Heads names={COUNTRY_HEADS} />
      <tbody>
        {props.countries.map((c) => (
          <CountryRow key={c.railway} country={c} open={props.open} />
        ))}
      </tbody>
    </table>
  );
}

export function CountryView(props: { planner: Planner; show: () => void }) {
  const { planner, show } = props;
  const { draft, analysis } = planner;
  const { countries, trades } = useMemo(
    () => ({
      countries: countriesOf(draft, analysis),
      trades: tradesOf(draft, analysis),
    }),
    [draft, analysis],
  );
  const open = (hub: string) => {
    planner.openRegion(hub);
    show();
  };
  return (
    <section
      className="day-view country-view"
      aria-label="Austausch der Länder"
    >
      <Note />
      <Countries countries={countries} open={open} />
      <h2>Verkehr zwischen den Ländern</h2>
      <Relations trades={trades} />
    </section>
  );
}
