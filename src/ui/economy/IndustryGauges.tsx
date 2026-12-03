import type { GameState, IndustryId } from '../../shared/types';
import { productionLabels } from '../../simulation/economy-production';
import {
  inboundTo,
  industryState,
  reservedAt,
} from '../../simulation/economy-state';
import {
  industry,
  type Hours,
  type RecipeConfig,
  type StoreConfig,
} from '../../simulation/industries';
import { dayHour, tonnes } from './economy-view';

type Props = { state: GameState; id: IndustryId };

const pct = (value: number, total: number) =>
  `${Math.max(0, Math.min(100, (value / total) * 100))}%`;

function GaugeBar({ state, id, x }: Props & { x: StoreConfig }) {
  const amount = industryState(state, id).stores.find(
    (y) => y.commodity === x.commodity,
  )!.amount;
  const extra =
    x.role === 'input'
      ? inboundTo(state, id, x.commodity)
      : reservedAt(state, id, x.commodity);
  const mark = x.role === 'input' ? x.minimum : x.target;
  return (
    <div className="gauge-bar" aria-hidden="true">
      <span className="gauge-fill" style={{ width: pct(amount, x.capacity) }} />
      <span
        className={`gauge-extra gauge-${x.role}`}
        style={
          x.role === 'input'
            ? { left: pct(amount, x.capacity), width: pct(extra, x.capacity) }
            : {
                left: pct(amount - extra, x.capacity),
                width: pct(extra, x.capacity),
              }
        }
      />
      {mark > 0 && (
        <span className="gauge-mark" style={{ left: pct(mark, x.capacity) }} />
      )}
    </div>
  );
}

export function StoreGauge({ state, id, x }: Props & { x: StoreConfig }) {
  const store = industryState(state, id).stores.find(
    (y) => y.commodity === x.commodity,
  )!;
  const input = x.role === 'input';
  return (
    <div className="store-gauge" data-role={x.role}>
      <header>
        <b>{x.commodity}</b>
        <span>
          {tonnes(store.amount)} / {tonnes(x.capacity)}
        </span>
      </header>
      <GaugeBar state={state} id={id} x={x} />
      <small>
        {input
          ? `unterwegs ${tonnes(inboundTo(state, id, x.commodity))} · Mindestbestand ${tonnes(x.minimum)}`
          : `reserviert ${tonnes(reservedAt(state, id, x.commodity))}${x.target > 0 ? ` · Abholung ab ${tonnes(x.target)}` : ''}`}
      </small>
      <small>
        {input ? 'verbraucht' : 'erzeugt'}{' '}
        {tonnes(input ? store.consumed : store.produced)} seit Spielbeginn
      </small>
    </div>
  );
}

function recipeFlow(r: RecipeConfig) {
  const list = (items: RecipeConfig['inputs']) =>
    items.map((i) => `${tonnes(i.amount)} ${i.commodity}`).join(' + ');
  return `${list(r.inputs) || 'ohne Rohstoff'} → ${list(r.outputs) || 'Verbrauch'}`;
}

export function RecipeCard({ state, id, i }: Props & { i: number }) {
  const r = industry(id).recipes[i],
    run = industryState(state, id).recipes[i];
  return (
    <div className="recipe-card" data-status={run.status}>
      <b>{r.name}</b>
      <span className="recipe-status">{productionLabels[run.status]}</span>
      <small>
        {recipeFlow(r)} je {r.duration / 60} min
      </small>
      <progress
        max={r.duration}
        value={run.elapsed}
        aria-label={`Fortschritt ${r.name}`}
      />
      <small>
        {Math.round((run.elapsed / r.duration) * 100)} % des laufenden
        Durchgangs
      </small>
    </div>
  );
}

function TimelineRow({
  label,
  hours,
  now,
}: {
  label: string;
  hours: Hours;
  now: number;
}) {
  return (
    <div className="timeline-row">
      <span>{label}</span>
      <div className="timeline-track">
        {hours.map(([from, to]) => (
          <span
            key={from}
            className="timeline-span"
            style={{ left: pct(from, 24), width: pct(to - from, 24) }}
          />
        ))}
        <i className="timeline-now" style={{ left: pct(now, 24) }} />
      </div>
    </div>
  );
}

export function DayTimeline({ state, id }: Props) {
  const config = industry(id);
  const now = dayHour(state.time);
  return (
    <div className="day-timeline" aria-label="Tagesablauf">
      <TimelineRow label="Arbeitszeit" hours={config.hours} now={now} />
      <TimelineRow label="Verladung" hours={config.loading} now={now} />
      <div className="timeline-row">
        <span />
        <div className="timeline-scale">
          {[0, 6, 12, 18, 24].map((h) => (
            <span key={h} style={{ left: pct(h, 24) }}>
              {String(h).padStart(2, '0')}:00
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
