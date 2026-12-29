import { commodityName } from '../../shared/commodity-name';
import type { Commodity } from '../../shared/types';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { tonnes } from '../../ui/ledger/format';
import { RELEASE_NAMES, releaseOf, wagonFor, wagonOptions } from './goods';
import { accepts, iconOf, isNeed } from '../../shared/needs';
import { goodsBalances, type GoodsBalance } from './traffic';
import type { Planner } from './use-planner';

function WagonChoice({ planner, id }: { planner: Planner; id: Commodity }) {
  const options = wagonOptions(id);
  if (!options.length) return <span>keine Wagenbauart</span>;
  return (
    <select
      aria-label={`Wagen für ${commodityName(id)}`}
      value={wagonFor(planner.draft, id)!.key}
      onChange={(e) => {
        const wagons = { ...planner.draft.wagons, [id]: e.target.value };
        planner.update((d) => ({ ...d, wagons }));
      }}
    >
      {options.map((w) => (
        <option key={w.key} value={w.key}>
          {w.name} · {tonnes(w.payload)}
        </option>
      ))}
    </select>
  );
}

function Wagons({ planner, id }: { planner: Planner; id: Commodity }) {
  return (
    <tr className="wagon-choice">
      <td colSpan={6}>
        <WagonChoice planner={planner} id={id} />
        <small>{RELEASE_NAMES[releaseOf(id)]}</small>
      </td>
    </tr>
  );
}

function Row({ planner, b }: { planner: Planner; b: GoodsBalance }) {
  return (
    <tbody data-testid={`goods-${b.commodity}`}>
      <tr>
        <th scope="row">
          <CommodityIcon id={iconOf(b.commodity)} size={18} preview />
          {commodityName(b.commodity)}
        </th>
        <td>{isNeed(b.commodity) ? '–' : tonnes(b.supply)}</td>
        <td>{tonnes(b.demand)}</td>
        <td>{tonnes(b.assigned)}</td>
        <td className={b.uncovered ? 'is-problem' : ''}>
          {tonnes(b.uncovered)}
        </td>
        <td>{isNeed(b.commodity) ? '–' : tonnes(b.surplus)}</td>
      </tr>
      {!isNeed(b.commodity) && <Wagons planner={planner} id={b.commodity} />}
    </tbody>
  );
}

export function GoodsTable({ planner }: { planner: Planner }) {
  const { filter } = planner;
  const rows = goodsBalances(planner.analysis).filter(
    (b) => !filter.length || filter.some((c) => accepts(b.commodity, c)),
  );
  return (
    <table>
      <thead>
        <tr>
          <th>Ware je Tag</th>
          <th>Angebot</th>
          <th>Bedarf</th>
          <th>zugeteilt</th>
          <th>offen</th>
          <th>ohne Ziel</th>
        </tr>
      </thead>
      {rows.map((b) => (
        <Row key={b.commodity} planner={planner} b={b} />
      ))}
    </table>
  );
}
