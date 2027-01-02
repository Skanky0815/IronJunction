import { CargoAmount } from './CargoAmount';
import { CommodityIcon } from '../common/CommodityIcon';
import { commodityName } from '../../shared/commodity-name';
import { useState } from 'react';
import type { CSSProperties } from 'react';
import type { GameState, IndustryId } from '../../shared/types';
import { productionLabels } from '../../simulation/economy-production';
import {
  inboundTo,
  industryState,
  storeState,
  reservedAt,
} from '../../simulation/economy-state';
import {
  industry,
  hoursLabel,
  type Hours,
  type RecipeConfig,
  type StoreConfig,
} from '../../simulation/industries';
import { dayHour, tonnes } from './economy-view';
import { BarHint } from './IndustryDialogParts';

type Props = { state: GameState; id: IndustryId };

const pct = (value: number, total: number) =>
  `${Math.max(0, Math.min(100, (value / total) * 100))}%`;

type Segment = { cls: string; style: CSSProperties; tip: string };

type GaugeData = {
  x: Pick<StoreConfig, 'role' | 'capacity' | 'minimum'>;
  amount: number;
  extra: number;
};

function segments({ x, amount, extra }: GaugeData) {
  const input = x.role === 'input';
  const list: Segment[] = [
    {
      cls: 'gauge-fill',
      style: { width: pct(input ? amount : amount - extra, x.capacity) },
      tip: input
        ? `Im Lager: ${tonnes(amount)}`
        : `Frei verfügbar: ${tonnes(amount - extra)}`,
    },
  ];
  if (extra > 0)
    list.push({
      cls: `gauge-extra gauge-${x.role}`,
      style: input
        ? { left: pct(amount, x.capacity), width: pct(extra, x.capacity) }
        : {
            left: pct(amount - extra, x.capacity),
            width: pct(extra, x.capacity),
          },
      tip: input
        ? `Unterwegs: ${tonnes(extra)}, noch nicht im Lager`
        : `Für Transporte reserviert: ${tonnes(extra)}`,
    });
  return [...list, ...markSegment(x)];
}

function markSegment(x: GaugeData['x']): Segment[] {
  if (x.role !== 'input' || x.minimum <= 0) return [];
  const tip = `Mindestbestand ${tonnes(x.minimum)}: darunter fehlt Nachschub`;
  const style = { left: pct(x.minimum, x.capacity) };
  return [{ cls: 'gauge-mark', style, tip }];
}

export function GaugeBar(data: GaugeData) {
  const [tip, setTip] = useState<string | null>(null);
  return (
    <div className="bar-hint" onMouseLeave={() => setTip(null)}>
      <div className="gauge-bar">
        {segments(data).map((seg) => (
          <span
            key={seg.cls}
            className={seg.cls}
            style={seg.style}
            tabIndex={0}
            aria-label={seg.tip}
            onMouseEnter={() => setTip(seg.tip)}
            onFocus={() => setTip(seg.tip)}
            onBlur={() => setTip(null)}
          />
        ))}
      </div>
      {tip && (
        <span role="tooltip" className="flow-tip shown">
          {tip}
        </span>
      )}
    </div>
  );
}

function StoreTotals({ state, id, x }: Props & { x: StoreConfig }) {
  const store = storeState(state, id, x.commodity)!;
  const input = x.role === 'input';
  return (
    <small>
      {input ? 'verbraucht' : 'erzeugt'}{' '}
      {tonnes(input ? store.consumed : store.produced)} seit Spielbeginn
      {!input && state.region && <> · Anfangsbestand {tonnes(x.initial)}</>}
      {x.tradeOutlet && <> · weiterverkauft {tonnes(store.sold ?? 0)}</>}
    </small>
  );
}

export function StoreGauge({ state, id, x }: Props & { x: StoreConfig }) {
  const store = storeState(state, id, x.commodity)!;
  const input = x.role === 'input';
  const extra = input
    ? inboundTo(state, id, x.commodity)
    : reservedAt(state, id, x.commodity);
  return (
    <div className="store-gauge" data-role={x.role}>
      <header>
        <b>
          <CommodityIcon id={x.commodity} />
          {commodityName(x.commodity)}
        </b>
        <span>
          {tonnes(store.amount)} / {tonnes(x.capacity)}
        </span>
      </header>
      <GaugeBar amount={store.amount} extra={extra} x={x} />
      <small>
        {input
          ? `unterwegs ${tonnes(extra)} · Mindestbestand ${tonnes(x.minimum)}`
          : `reserviert ${tonnes(extra)}`}
      </small>
      <StoreTotals state={state} id={id} x={x} />
    </div>
  );
}

function flow(items: RecipeConfig['inputs'], fallback: string) {
  if (!items.length) return fallback;
  return items.map((item, index) => (
    <span key={item.commodity}>
      {index > 0 && ' + '}
      <CargoAmount order={item} />
    </span>
  ));
}

export function RecipeCard({ state, id, i }: Props & { i: number }) {
  const r = industry(id, state).recipes[i],
    run = industryState(state, id).recipes[i];
  return (
    <div className="recipe-card" data-status={run.status}>
      <b>{r.name}</b>
      <span className="recipe-status">{productionLabels[run.status]}</span>
      <small>
        {flow(r.inputs, 'ohne Rohstoff')} → {flow(r.outputs, 'Verbrauch')} je{' '}
        {r.duration / 60} min
      </small>
      <BarHint part="process">
        <progress
          max={r.duration}
          value={run.elapsed}
          aria-label={`Fortschritt ${r.name}`}
        />
      </BarHint>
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
      <span>
        {label}
        <small>{hoursLabel(hours)}</small>
      </span>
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
  const config = industry(id, state);
  const now = dayHour(state.time);
  return (
    <div
      className="day-timeline"
      aria-label="Tagesablauf"
      data-guide-area="industry-timeline"
    >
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
