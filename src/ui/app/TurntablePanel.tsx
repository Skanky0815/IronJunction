import { tablePlan } from '../../simulation/level-depot';
import { localName } from '../../simulation/level-services';
import type { AppCtx } from './derive';
import { bayAt } from '../../simulation/turntable';
export function TurntablePanel({ ctx }: { ctx: AppCtx }) {
  const table = ctx.state.turntable!;
  const moving = table.angle !== table.target;
  const plan = tablePlan(ctx.state.network);
  const selected = bayAt(plan, table.target).stall;
  const entry = bayAt(plan, 0).stall;
  return (
    <div className="panel-content">
      <span className="type-pill">Bw {localName(ctx.state)}</span>
      <h2>Drehscheibe</h2>
      <p>
        {moving ? 'Dreht zu' : 'Verriegelt auf'} Stand {selected}
      </p>
      <p>
        Eine einzelne Lok vollständig auf die Bühne fahren und die Fahrstraße
        auflösen. Stand {entry} verbindet die Bühne mit der Zufahrt.
      </p>
      {plan.bays.map(({ stall }) => (
        <button
          key={stall}
          className="secondary full"
          disabled={moving || selected === stall}
          onClick={() => ctx.command({ type: 'turnTable', stall })}
        >
          {stall === entry ? `Stand ${stall} · Zufahrt` : `Stand ${stall}`}
        </button>
      ))}
    </div>
  );
}
