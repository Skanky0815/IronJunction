import { useState } from 'react';
import { commodityName } from '../../shared/commodity-name';
import type { Commodity } from '../../shared/types';
import { CommodityIcon } from '../../ui/common/CommodityIcon';
import { RELEASE_NAMES, releaseOf } from './goods';
import { GOODS_COLORS } from './goods-colors';
import type { Planner } from './use-planner';

function toggled(filter: Commodity[], id: Commodity) {
  return filter.includes(id) ? filter.filter((f) => f !== id) : [...filter, id];
}

function GoodsChip({ planner, id }: { planner: Planner; id: Commodity }) {
  const { filter, setFilter } = planner;
  const release = releaseOf(id);
  return (
    <button
      className="goods-chip"
      aria-pressed={filter.includes(id)}
      title={`${commodityName(id)}: ${RELEASE_NAMES[release]}`}
      onClick={() => setFilter(toggled(filter, id))}
    >
      <i style={{ background: GOODS_COLORS[id] }} />
      <CommodityIcon id={id} preview />
      {commodityName(id)}
      {release !== 'regular' && <small>{RELEASE_NAMES[release]}</small>}
    </button>
  );
}

const FEW = 10;

export function FilterBar({ planner }: { planner: Planner }) {
  const goods = [...new Set(planner.analysis.flows.map((f) => f.commodity))];
  const [all, setAll] = useState(false);
  const many = goods.length > FEW;
  const shown =
    many && !all ? goods.filter((g) => planner.filter.includes(g)) : goods;
  return (
    <div className="filter-bar" role="group" aria-label="Waren filtern">
      <button
        aria-pressed={!planner.filter.length}
        onClick={() => planner.setFilter([])}
      >
        Alle Waren
      </button>
      {shown.map((id) => (
        <GoodsChip key={id} planner={planner} id={id} />
      ))}
      {many && (
        <button aria-expanded={all} onClick={() => setAll(!all)}>
          {all ? 'Weniger Waren zeigen' : `Alle ${goods.length} Waren zeigen`}
        </button>
      )}
      {!goods.length && (
        <span>Noch keine Warenläufe. Betrieb wählen und Ziel zuordnen.</span>
      )}
    </div>
  );
}
