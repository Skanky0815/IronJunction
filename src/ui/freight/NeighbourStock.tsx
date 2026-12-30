import type { GameState, NeighbourWagonRequest } from '../../shared/types';
import { industry } from '../../simulation/industries';
import { transferChoice } from '../../simulation/neighbour-stock-dispatch';
import type { AppCtx } from '../app/derive';
import { StockGroup, type Group } from './StockGroup';
import { TransferTrain } from './TransferTrain';
import { useStockChoice } from './use-stock-choice';

type Station = NeighbourWagonRequest['neighbourId'];
type Props = { ctx: AppCtx; neighbourId: Station; name: string };

function groups(state: GameState, neighbourId: Station, name: string): Group[] {
  const all = transferChoice(state, neighbourId);
  const stock = all.filter((v) => v.source === 'stock');
  const loaded = [
    ...new Set(stock.flatMap((v) => (v.destination ? [v.destination] : []))),
  ];
  return [
    ...loaded.map((id) => ({
      title: `Für ${industry(id, state).name}`,
      vehicles: stock.filter((v) => v.destination === id),
    })),
    { title: 'Leere Wagen', vehicles: stock.filter((v) => !v.destination) },
    { title: 'Gekauft', vehicles: all.filter((v) => v.source === 'purchase') },
    {
      title: `Kann ${name} noch beistellen`,
      vehicles: all.filter((v) => v.source === 'provided'),
    },
  ].filter((group) => group.vehicles.length);
}

export function NeighbourStock({ ctx, neighbourId, name }: Props) {
  const sorted = groups(ctx.state, neighbourId, name);
  const choice = useStockChoice(sorted.flatMap((group) => group.vehicles));
  return (
    <section className="neighbour-stock" aria-label="Bereitstehende Wagen">
      {!sorted.length && <p>Zurzeit stehen keine Wagen bereit.</p>}
      {sorted.map((group) => (
        <StockGroup
          key={group.title}
          {...{ state: ctx.state, group, choice }}
        />
      ))}
      <TransferTrain {...{ ctx, neighbourId, choice }} />
    </section>
  );
}
