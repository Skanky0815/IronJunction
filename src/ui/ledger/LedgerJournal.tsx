import type { GameState, LedgerEntry } from '../../shared/types';
import { INCOME } from '../../simulation/prices';
import { dayTime, mark } from './format';

function withBalance(state: GameState) {
  let balance = state.ledger.balance;
  return state.ledger.entries.toReversed().map((entry) => {
    const row = { entry, balance };
    balance -= entry.amount;
    return row;
  });
}

function JournalRow({
  entry,
  balance,
}: {
  entry: LedgerEntry;
  balance: number;
}) {
  const income = INCOME.includes(entry.category);
  return (
    <tr className={income ? 'income' : 'expense'}>
      <td>{dayTime(entry.time)}</td>
      <td>
        <b>{entry.category}</b> {entry.text}
      </td>
      <td className="amount">{income ? mark(entry.amount) : ''}</td>
      <td className="amount">{income ? '' : mark(-entry.amount)}</td>
      <td className="amount">{mark(balance)}</td>
    </tr>
  );
}

function JournalHead() {
  return (
    <thead>
      <tr>
        <th scope="col">Zeit</th>
        <th scope="col">Buchung</th>
        <th scope="col" className="amount">
          Einnahme
        </th>
        <th scope="col" className="amount">
          Ausgabe
        </th>
        <th scope="col" className="amount">
          Bestand
        </th>
      </tr>
    </thead>
  );
}

export function LedgerJournal({ state }: { state: GameState }) {
  const rows = withBalance(state);
  if (!rows.length)
    return (
      <p className="subtle">
        Noch keine Buchungen. Anfangsbestand {mark(state.ledger.balance)}.
      </p>
    );
  return (
    <table className="ledger-table journal" aria-label="Buchungen">
      <JournalHead />
      <tbody>
        {rows.map((row) => (
          <JournalRow key={row.entry.id} {...row} />
        ))}
      </tbody>
    </table>
  );
}
