import { commodityName } from '../../shared/commodity-name';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { tonnes } from '../../ui/ledger/format';
import { AmountInput } from './AmountInput';
import type { PortBalance } from './analysis';
import { ChainRequest } from './ChainRequest';
import { addFlow, removePort, setPort } from './draft';
import { pieces, RELEASE_NAMES, releaseOf, wagonFor, wagonPace } from './goods';
import { accepts, goodsOf, isNeed } from './needs';
import { portName, type PortRef } from './model';
import type { Planner } from './use-planner';

const refOf = (b: PortBalance): PortRef => ({
  site: b.site.id,
  port: b.port.id,
});

const refKey = (b: PortBalance) => `${b.site.id}:${b.port.id}`;

function partnersOf(planner: Planner, balance: PortBalance) {
  const { analysis, draft } = planner;
  const incoming = balance.direction === 'inputs';
  const own = refOf(balance);
  const linked = draft.flows
    .map((f) => (incoming ? [f.to, f.from] : [f.from, f.to]))
    .filter(([near]) => near.site === own.site && near.port === own.port)
    .map(([, far]) => `${far.site}:${far.port}`);
  return analysis.ports.filter(
    (p) =>
      p.direction !== balance.direction &&
      (incoming
        ? accepts(own.port, p.port.id)
        : accepts(p.port.id, own.port)) &&
      p.site.id !== balance.site.id &&
      !linked.includes(refKey(p)),
  );
}

function connect(planner: Planner, own: PortBalance, partner: PortBalance) {
  const [from, to] =
    own.direction === 'outputs' ? [own, partner] : [partner, own];
  const amount =
    Math.min(own.open, partner.open) ||
    Math.min(own.port.amount, partner.port.amount);
  planner.update((d) => addFlow(d, refOf(from), refOf(to), amount));
}

function Assign(props: { planner: Planner; balance: PortBalance }) {
  const { planner, balance } = props;
  const partners = partnersOf(planner, balance);
  const outgoing = balance.direction === 'outputs';
  const stations = planner.analysis.network.stations;
  if (!partners.length) return null;
  return (
    <select
      aria-label={`${portName(balance.port)} ${outgoing ? 'Ziel' : 'Lieferant'} zuordnen`}
      value=""
      onChange={(e) => {
        const partner = partners.find((p) => refKey(p) === e.target.value);
        if (partner) connect(planner, balance, partner);
      }}
    >
      <option value="">{outgoing ? 'Ziel' : 'Lieferant'} zuordnen …</option>
      {partners.map((p) => (
        <option key={refKey(p)} value={refKey(p)}>
          {p.port.id !== balance.port.id && `${portName(p.port)} · `}
          {p.site.name} ·{' '}
          {stations.find((s) => s.id === p.site.station)?.name ??
            'Station fehlt'}{' '}
          · {tonnes(p.open)} frei
        </option>
      ))}
    </select>
  );
}

function Status(props: { planner: Planner; balance: PortBalance }) {
  const { planner, balance } = props;
  const { port, direction, assigned, open } = balance;
  const release = releaseOf(port.commodity);
  const need = isNeed(port.id);
  const wagon = wagonFor(planner.draft, port.commodity);
  const facts = [
    direction === 'inputs'
      ? `gedeckt ${tonnes(assigned)}, offen ${tonnes(open)}`
      : `zugeordnet ${tonnes(assigned)}, ohne Ziel ${tonnes(open)}`,
    port.amount > 0 && wagon && wagonPace(port.amount, wagon.payload),
    !need && pieces(port.commodity, port.amount),
    port.assumed && 'Tagesmenge angenommen',
    !port.amount && 'keine laufende Menge im Spiel',
    need && `zählt: ${goodsOf(port).map(commodityName).join(', ')}`,
    !need && release !== 'regular' && RELEASE_NAMES[release],
  ];
  return <small>{facts.filter(Boolean).join(' · ')}</small>;
}

export function PortRow(props: { planner: Planner; balance: PortBalance }) {
  const { planner, balance } = props;
  const { port, direction, site } = balance;
  const ref = refOf(balance);
  return (
    <div className="port-row">
      <span>
        <CommodityIcon id={port.commodity} size={18} preview />
        {portName(port)}
      </span>
      <AmountInput
        label={`${portName(port)} Tagesmenge`}
        value={port.amount}
        onChange={(n) => planner.update((d) => setPort(d, ref, direction, n))}
      />
      t/Tag
      <button
        aria-label={`${portName(port)} aus ${site.name} entfernen`}
        onClick={() => planner.update((d) => removePort(d, ref, direction))}
      >
        ×
      </button>
      <Status planner={planner} balance={balance} />
      {direction === 'inputs' && (
        <ChainRequest planner={planner} balance={balance} />
      )}
      <Assign planner={planner} balance={balance} />
    </div>
  );
}
