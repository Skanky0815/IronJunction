import type { AppCtx } from './derive';
import { ANGLE, STALLS } from '../../simulation/turntable';
export function TurntablePanel({ ctx }: { ctx: AppCtx }) {
  const table = ctx.state.turntable!;
  const moving = table.angle !== table.target;
  const selected = Math.round(table.target / ANGLE) + 3;
  return (
    <div className="panel-content">
      <span className="type-pill">Bw Westhafen</span>
      <h2>Drehscheibe</h2>
      <p>
        {moving ? 'Dreht zu Stand ' : 'Verriegelt auf Stand '}
        {selected}
      </p>
      <p>
        Eine einzelne Lok vollständig auf die Bühne fahren und die Fahrstraße
        auflösen. Stand 3 verbindet die Bühne mit der Zufahrt.
      </p>
      {STALLS.map((stall) => (
        <button
          key={stall}
          className="secondary full"
          disabled={moving || selected === stall}
          onClick={() => ctx.command({ type: 'turnTable', stall })}
        >
          Stand {stall}
          {stall === 3 ? ' · Zufahrt' : ''}
        </button>
      ))}
    </div>
  );
}
