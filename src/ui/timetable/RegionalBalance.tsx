import { operatingRegion } from '../../levels/regions';
import type { GameState } from '../../shared/types';
import { regionalBalance } from '../../simulation/regional-balance';

const tonnes = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 1 });
type Rows = ReturnType<typeof regionalBalance>;

function Goods({ rows }: { rows: Rows }) {
  return (
    <table aria-label="Regionale Warenbilanz in Tonnen">
      <thead>
        <tr>
          <th>Ware</th>
          <th>Bedarf</th>
          <th>Angebot</th>
          <th>Einfuhr</th>
          <th>Lager</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((x) => (
          <tr key={x.commodity}>
            <th>{x.commodity}</th>
            <td>{tonnes.format(x.demand)}</td>
            <td>{tonnes.format(x.supply)}</td>
            <td>
              <b>{x.imports ? tonnes.format(x.imports) : '–'}</b>
            </td>
            <td>{tonnes.format(x.stock)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function RegionalBalance({ state }: { state: GameState }) {
  const rows = regionalBalance(state);
  const total = rows.reduce((n, x) => n + x.imports, 0);
  const extra = rows
    .filter((x) => x.surplus)
    .map((x) => tonnes.format(x.surplus) + ' t ' + x.commodity);
  return (
    <details className="region-balance" open={location.hash === '#warenbilanz'}>
      <summary>
        {Object.keys(operatingRegion(state).places).length} Orte ·{' '}
        {tonnes.format(total)} t Einfuhr pro Tag
      </summary>
      Bedarf und Angebot in Tonnen bei voller Produktion. Lokomotivkohle kommt
      je nach Betrieb hinzu.
      <div>
        <Goods rows={rows} />
      </div>
      {extra.length > 0 && (
        <p>Pro Tag bleiben bis zu {extra.join(', ')} übrig.</p>
      )}
      Lager zeigt den aktuellen Vorrat ohne Wagenladungen. Die Einfuhr hält den
      Bestand auf Dauer stabil.
    </details>
  );
}
