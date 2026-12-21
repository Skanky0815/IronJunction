import { tablePlan } from '../../simulation/level-depot';
import { localName } from '../../simulation/level-services';
import type { AppCtx } from './derive';
import { bayAt } from '../../simulation/turntable';
export function TurntablePanel({ ctx }: { ctx: AppCtx }) {
  const table = ctx.state.turntable!;
  const moving = table.angle !== table.target;
  const plan = tablePlan(ctx.state.network);
  const selected = bayAt(plan, table.target);
  const entry = bayAt(plan, 0).stall;
  return (
    <div className="panel-content">
      <span className="type-pill">Bw {localName(ctx.state)}</span>
      <h2>Drehscheibe</h2>
      <p>
        {moving ? 'Dreht zu' : 'Verriegelt auf'}{' '}
        {selected.name ?? 'Stand ' + selected.stall}
      </p>
      <p>Lok vollständig auf die Bühne fahren und Fahrstraße auflösen.</p>
      {plan.bays.map(({ stall, name, entryLabel }) => (
        <button
          key={stall}
          className="secondary full"
          disabled={moving || selected.stall === stall}
          onClick={() => ctx.command({ type: 'turnTable', stall })}
        >
          {name ?? `Stand ${stall}`}
          {stall === entry ? ' · Zufahrt' : entryLabel && ' · ' + entryLabel}
        </button>
      ))}
    </div>
  );
}
