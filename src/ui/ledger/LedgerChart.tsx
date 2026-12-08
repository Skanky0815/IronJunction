import { useState } from 'react';
import type { GameState, LedgerPeriod } from '../../shared/types';
import {
  CHART_STEPS,
  chartPeriods,
  niceMax,
  periodLabel,
  periodTitle,
  type ChartRange,
} from './chart-data';
import { mark } from './format';

const W = 720,
  H = 180,
  LEFT = 56,
  RIGHT = 8,
  TOP = 12,
  BOTTOM = 28;
const PLOT_W = W - LEFT - RIGHT,
  PLOT_H = H - TOP - BOTTOM,
  BASE = TOP + PLOT_H,
  GAP = 2;
const TICK_EVERY = { hours: 3, days: 1 };
const RANGES = [
  ['hours', 'Stunden'],
  ['days', 'Tage'],
] as const;

type Scale = {
  band: number;
  bar: number;
  y: (v: number) => number;
  max: number;
};

function column(x: number, value: number, s: Scale, kind: string) {
  const top = s.y(value),
    w = s.bar;
  if (BASE - top < 0.5) return null;
  const r = Math.min(4, BASE - top, w / 2);
  const d = `M${x},${BASE}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${BASE}Z`;
  return <path className={`ledger-bar ${kind}`} d={d} />;
}

function Axis({ s }: { s: Scale }) {
  const ticks = Array.from(
    { length: CHART_STEPS + 1 },
    (_, i) => (i * s.max) / CHART_STEPS,
  );
  return ticks.map((t) => (
    <g key={t} className="ledger-grid">
      <line x1={LEFT} x2={W - RIGHT} y1={s.y(t)} y2={s.y(t)} />
      <text x={LEFT - 6} y={s.y(t) + 3} textAnchor="end">
        {mark(t, Number.isInteger(t) ? 0 : 1)}
      </text>
    </g>
  ));
}

type PeriodProps = {
  p: LedgerPeriod;
  i: number;
  s: Scale;
  range: ChartRange;
  onHover: (i: number | null) => void;
};

function Period({ p, i, s, range, onHover }: PeriodProps) {
  const middle = LEFT + i * s.band + s.band / 2;
  const x = middle - s.bar - GAP / 2;
  return (
    <g onPointerEnter={() => onHover(i)} onPointerLeave={() => onHover(null)}>
      <rect
        className="ledger-hit"
        x={LEFT + i * s.band}
        y={TOP}
        width={s.band}
        height={PLOT_H}
      />
      {column(x, p.income, s, 'income')}
      {column(x + s.bar + GAP, p.expenses, s, 'expense')}
      {i % TICK_EVERY[range] === 0 && (
        <text className="ledger-tick" x={middle} y={H - 10} textAnchor="middle">
          {periodLabel(range, p.period)}
        </text>
      )}
    </g>
  );
}

function Tooltip({ p, i, s, range }: Omit<PeriodProps, 'onHover'>) {
  const at = ((LEFT + (i + 0.5) * s.band) / W) * 100;
  return (
    <div
      className="ledger-tooltip"
      style={{ left: `${Math.min(86, Math.max(14, at))}%` }}
      role="status"
    >
      <b>{periodTitle(range, p.period)}</b>
      <span>Einnahmen {mark(p.income)}</span>
      <span>Ausgaben {mark(p.expenses)}</span>
      <span>Saldo {mark(p.income - p.expenses)}</span>
    </div>
  );
}

function Legend() {
  return (
    <div className="ledger-legend" aria-hidden="true">
      <span>
        <i className="income" />
        Einnahmen
      </span>
      <span>
        <i className="expense" />
        Ausgaben
      </span>
    </div>
  );
}

function RangeSwitch({
  range,
  onRange,
}: {
  range: ChartRange;
  onRange: (r: ChartRange) => void;
}) {
  return (
    <div className="ledger-range segmented" role="group" aria-label="Zeitraum">
      {RANGES.map(([id, label]) => (
        <button
          key={id}
          type="button"
          aria-pressed={range === id}
          onClick={() => onRange(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function scaleFor(periods: LedgerPeriod[]): Scale {
  const max = niceMax(
    Math.max(...periods.flatMap((p) => [p.income, p.expenses])),
  );
  const band = PLOT_W / periods.length;
  return {
    band,
    bar: Math.min(16, (band - 8) / 2),
    max,
    y: (v) => TOP + PLOT_H * (1 - v / max),
  };
}

function summary(range: ChartRange, periods: LedgerPeriod[]) {
  const income = periods.reduce((n, p) => n + p.income, 0),
    expenses = periods.reduce((n, p) => n + p.expenses, 0);
  const span = range === 'hours' ? '24 Betriebsstunden' : '14 Betriebstage';
  return `Letzte ${span}: Einnahmen ${mark(income)}, Ausgaben ${mark(expenses)}`;
}

function Plot({ state, range }: { state: GameState; range: ChartRange }) {
  const [hover, setHover] = useState<number | null>(null);
  const periods = chartPeriods(state, range);
  const s = scaleFor(periods);
  return (
    <div className="ledger-plot">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={summary(range, periods)}
        data-testid="ledger-chart"
        data-range={range}
      >
        <Axis s={s} />
        {periods.map((p, i) => (
          <Period key={p.period} {...{ p, i, s, range }} onHover={setHover} />
        ))}
      </svg>
      {hover !== null && periods[hover] && (
        <Tooltip p={periods[hover]} i={hover} s={s} range={range} />
      )}
    </div>
  );
}

export function LedgerChart({ state }: { state: GameState }) {
  const [range, setRange] = useState<ChartRange>('hours');
  return (
    <figure className="ledger-chart">
      <figcaption>
        Einnahmen und Ausgaben je {range === 'hours' ? 'Stunde' : 'Tag'}
      </figcaption>
      <div className="ledger-chart-head">
        <Legend />
        <RangeSwitch range={range} onRange={setRange} />
      </div>
      <Plot state={state} range={range} />
    </figure>
  );
}
