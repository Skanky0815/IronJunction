import type { GameState, LedgerPeriod } from '../../shared/types';

export type ChartRange = 'hours' | 'days';
export const CHART_PERIODS = { hours: 24, days: 14 } as const;
export const CHART_STEPS = 4;
const SECONDS = { hours: 3600, days: 86400 } as const;

export function chartPeriods(
  state: GameState,
  range: ChartRange = 'hours',
): LedgerPeriod[] {
  const count = CHART_PERIODS[range];
  const now = Math.floor(state.time / SECONDS[range]);
  const known = new Map(state.ledger[range].map((p) => [p.period, p]));
  return Array.from({ length: count }, (_, i) => {
    const period = now - count + 1 + i;
    return known.get(period) ?? { period, income: 0, expenses: 0 };
  });
}

export function niceMax(value: number) {
  if (value <= 0) return CHART_STEPS;
  const raw = value / CHART_STEPS;
  const base = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].find((f) => f * base >= raw)! * base;
  return step * CHART_STEPS;
}

export function hourLabel(hour: number) {
  return `${String(((hour % 24) + 24) % 24).padStart(2, '0')}:00`;
}

export function periodLabel(range: ChartRange, period: number) {
  return range === 'hours' ? hourLabel(period) : `Tag ${period + 1}`;
}

export function periodTitle(range: ChartRange, period: number) {
  return range === 'hours'
    ? `${hourLabel(period)}–${hourLabel(period + 1)}`
    : `Tag ${period + 1}`;
}
