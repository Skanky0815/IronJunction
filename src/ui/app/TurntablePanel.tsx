import { tablePlan } from '../../simulation/level-depot';
import { localName } from '../../simulation/level-services';
import type { AppCtx } from './derive';
import { bayAt } from '../../simulation/turntable';
export function TurntablePanel({ ctx }: { ctx: AppCtx }) {
  const table = ctx.state.turntable!;
  const moving = table.angle !== table.target;
  const plan = tablePlan(ctx.state.network);
  const selected = bayAt(plan, table.target);

  return (
    <div className="panel-content">
      <span className="type-pill">Bw {localName(ctx.state)}</span>
      <h2>Drehscheibe</h2>
      <p>
        {moving ? 'Dreht zu' : 'Verriegelt auf'}{' '}
        {selected.name ?? 'Stand ' + selected.stall}
      </p>
      <p>Lok vollständig auf die Bühne fahren und Fahrstraße auflösen.</p>
      <button
        className="secondary full"
        disabled={moving}
        onClick={() => ctx.command({ type: 'turnTable', reverse: true })}
      >
        Bühne um 180° drehen
      </button>
      <Stands ctx={ctx} moving={moving} selected={selected.stall} />
    </div>
  );
}

function Stands({
  ctx,
  moving,
  selected,
}: {
  ctx: AppCtx;
  moving: boolean;
  selected: number;
}) {
  const plan = tablePlan(ctx.state.network);
  const entry = bayAt(plan, 0).stall;
  return (
    <>
      {plan.bays.map(({ stall, name, entryLabel }) => (
        <button
          key={stall}
          className="secondary full"
          disabled={moving || selected === stall}
          onClick={() => ctx.command({ type: 'turnTable', stall })}
        >
          {name ?? `Stand ${stall}`}
          {stall === entry ? ' · Zufahrt' : entryLabel && ' · ' + entryLabel}
        </button>
      ))}
    </>
  );
}
