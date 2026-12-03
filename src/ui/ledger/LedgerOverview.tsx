import type { GameState, LedgerCategory } from '../../shared/types';
import { upkeepRate } from '../../simulation/ledger';
import { EXPENSES, INCOME, START_BALANCE } from '../../simulation/prices';
import { mark } from './format';
import { LedgerChart } from './LedgerChart';

function sum(state: GameState, categories: LedgerCategory[]) {
  return categories.reduce((n, c) => n + state.ledger.totals[c], 0);
}

function CategoryRows({
  state,
  categories,
}: {
  state: GameState;
  categories: LedgerCategory[];
}) {
  return categories.map((c) => (
    <tr key={c}>
      <th scope="row">{c}</th>
      <td className="amount">{mark(Math.abs(state.ledger.totals[c]))}</td>
    </tr>
  ));
}

function Figure({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: string;
}) {
  return (
    <div className={`ledger-figure ${tone ?? ''}`}>
      <small>{label}</small>
      <b>{value}</b>
    </div>
  );
}

function Figures({ state }: { state: GameState }) {
  const balance = state.ledger.balance;
  return (
    <div className="ledger-figures">
      <Figure
        label="Kassenbestand"
        value={mark(balance)}
        tone={balance < 0 ? 'negative' : ''}
      />
      <Figure
        label="Einnahmen gesamt"
        value={mark(sum(state, INCOME))}
        tone="income"
      />
      <Figure
        label="Ausgaben gesamt"
        value={mark(Math.abs(sum(state, EXPENSES)))}
        tone="expense"
      />
      <Figure
        label="Unterhalt eigene Fahrzeuge"
        value={`${mark(upkeepRate(state))} je Tag`}
      />
    </div>
  );
}

function CategoryTable({
  state,
  title,
  categories,
}: {
  state: GameState;
  title: string;
  categories: LedgerCategory[];
}) {
  return (
    <table className="ledger-table" aria-label={`${title} nach Art`}>
      <caption>{title}</caption>
      <tbody>
        <CategoryRows state={state} categories={categories} />
      </tbody>
    </table>
  );
}

export function LedgerOverview({ state }: { state: GameState }) {
  return (
    <div className="ledger-overview">
      <Figures state={state} />
      <LedgerChart state={state} />
      <div className="ledger-columns">
        <CategoryTable state={state} title="Einnahmen" categories={INCOME} />
        <CategoryTable state={state} title="Ausgaben" categories={EXPENSES} />
      </div>
      <p className="subtle">
        Anfangsbestand {mark(START_BALANCE, 0)}. Unterhalt läuft nur mit der
        Betriebszeit und wird stündlich verbucht; offen{' '}
        {mark(state.ledger.upkeepDue)}.
      </p>
    </div>
  );
}
