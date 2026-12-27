import { supplierIds, railways, type Railway } from '../../shared/railways';
import { RailwayBadge } from './RailwayBadge';

export type RailwayFilterProps = {
  railway: Railway | null;
  onRailway: (id: Railway | null) => void;
};

export function RailwayFilter({ railway, onRailway }: RailwayFilterProps) {
  return (
    <div className="railway-filter" role="group" aria-label="Bahnverwaltung">
      {[null, ...supplierIds].map((id) => {
        const name = id ? railways[id] : 'Alle';
        return (
          <button
            key={name}
            type="button"
            aria-label={name}
            data-railway={id ?? undefined}
            aria-pressed={railway === id}
            onClick={() => onRailway(id)}
          >
            {id && <RailwayBadge railway={id} />}
            {name}
          </button>
        );
      })}
    </div>
  );
}
